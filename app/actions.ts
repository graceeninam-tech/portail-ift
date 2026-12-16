"use server";

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  db,
  signer,
  signerSessionResponsable,
  sessionUtilisateur,
  journaliser,
  lireBase,
} from "@/lib/base";

const scrypt = promisify(scryptCallback);

function valeur(formData: FormData, cle: string) {
  const champ = formData.get(cle);
  return typeof champ === "string" ? champ.trim() : "";
}

function chaine(formData: FormData, cle: string) {
  const champ = formData.get(cle);
  return typeof champ === "string" ? champ : "";
}

async function definirCookie(jeton: string) {
  (await cookies()).set("session", jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 3600,
  });
}

async function noter(action: string) {
  const session = await sessionUtilisateur();
  await journaliser(session?.role ?? "visiteur", action);
}

function motDePasseValide(motDePasse: string, hash: string) {
  const [sel, empreinte] = hash.split(":");
  if (!sel || !empreinte || !/^[a-f\d]{128}$/i.test(empreinte)) return Promise.resolve(false);
  return scrypt(motDePasse, sel, 64).then((derive) =>
    timingSafeEqual(Buffer.from(empreinte, "hex"), derive as Buffer),
  );
}

export async function connecter(formData: FormData) {
  const role = valeur(formData, "role");
  const motDePasse = chaine(formData, "motDePasse");
  const admin = role === "admin";
  const secret = admin ? process.env.ADMIN_PASSWORD : process.env.RESP_PASSWORD;
  if (!secret || !["admin", "responsable"].includes(role) || motDePasse !== secret) {
    await journaliser(admin ? "admin" : "responsable", "Échec de connexion");
    redirect("/connexion?erreur=1");
  }
  const expiration = Date.now() + 8 * 3600 * 1000;
  const valeurSession = `${role}.${expiration}`;
  await definirCookie(`${valeurSession}.${signer(valeurSession)}`);
  await noter(admin ? "Connexion administrateur" : "Connexion responsable démo");
  redirect("/tableau");
}

export async function inscrireResponsable(formData: FormData) {
  const nom = valeur(formData, "nom").slice(0, 100);
  const email = valeur(formData, "email").toLowerCase().slice(0, 254);
  const motDePasse = chaine(formData, "motDePasse");
  const confirmation = chaine(formData, "confirmation");
  const choixCommunaute = valeur(formData, "communauteId");
  const nouvelleCommunaute = choixCommunaute === "autre";
  const nomCommunaute = valeur(formData, "nomCommunaute").slice(0, 120);
  const communauteId = Number(choixCommunaute);

  if (
    nom.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    motDePasse.length < 12 ||
    motDePasse !== confirmation ||
    (nouvelleCommunaute && nomCommunaute.length < 2) ||
    (!nouvelleCommunaute &&
      (!Number.isSafeInteger(communauteId) || communauteId <= 0))
  ) {
    redirect("/connexion?inscription=invalide");
  }

  if (!nouvelleCommunaute) {
    const lectureCommunaute = await lireBase(() =>
      db()`select id from communautes where id = ${communauteId} limit 1`,
    );
    if (!lectureCommunaute.ok) redirect("/connexion?inscription=indisponible");
    if (!lectureCommunaute.donnees.length) redirect("/connexion?inscription=invalide");
  } else {
    const doublon = await lireBase(() =>
      db()`select id from comptes_responsables where lower(email) = ${email}
        union all
        select id from demandes_communautes
        where type = 'responsable' and statut = 'en_attente'
          and lower(email_demandeur) = ${email}
        limit 1`,
    );
    if (!doublon.ok) redirect("/connexion?inscription=indisponible");
    if (doublon.donnees.length) redirect("/connexion?inscription=existe");
  }

  const sel = randomBytes(16).toString("hex");
  const empreinte = (await scrypt(motDePasse, sel, 64)) as Buffer;
  const hash = `${sel}:${empreinte.toString("hex")}`;
  if (nouvelleCommunaute) {
    const demande = await lireBase(() =>
      db()`insert into demandes_communautes
        (type, nom_communaute, nom_demandeur, email_demandeur, mot_de_passe_hash)
        values ('responsable', ${nomCommunaute}, ${nom}, ${email}, ${hash})
        on conflict do nothing returning id`,
    );
    if (!demande.ok) redirect("/connexion?inscription=indisponible");
    if (!demande.donnees.length) redirect("/connexion?inscription=existe");
    await noter("Demande de nouvelle communauté par un responsable");
    redirect("/connexion?inscription=communaute-envoyee");
  }

  const insertion = await lireBase(() =>
    db()`insert into comptes_responsables
      (nom, email, mot_de_passe_hash, communaute_id, statut)
      values (${nom}, ${email}, ${hash}, ${communauteId}, 'en_attente')
      on conflict (email) do nothing returning id`,
  );
  if (!insertion.ok) redirect("/connexion?inscription=indisponible");
  if (!insertion.donnees.length) redirect("/connexion?inscription=existe");
  await noter("Demande de compte responsable");
  redirect("/connexion?inscription=envoyee");
}

export async function connecterResponsable(formData: FormData) {
  const email = valeur(formData, "email").toLowerCase().slice(0, 254);
  const motDePasse = chaine(formData, "motDePasse");
  const lectureCompte = await lireBase(() =>
    db()`select id, communaute_id, statut, mot_de_passe_hash
      from comptes_responsables where email = ${email} limit 1`,
  );
  if (!lectureCompte.ok) redirect("/connexion?responsable=indisponible");
  const compte = lectureCompte.donnees[0];
  if (
    !compte ||
    !(await motDePasseValide(motDePasse, String(compte.mot_de_passe_hash)))
  ) {
    await journaliser("responsable", "Échec de connexion responsable");
    redirect("/connexion?erreur=1");
  }
  if (compte.statut === "en_attente") redirect("/connexion?responsable=en-attente");
  if (compte.statut !== "approuve") redirect("/connexion?responsable=non-approuve");

  await definirCookie(
    signerSessionResponsable(Number(compte.id), Number(compte.communaute_id)),
  );
  await noter("Connexion responsable individuel");
  redirect("/tableau");
}

export async function traiterDemandeResponsable(formData: FormData) {
  const role = await sessionUtilisateur();
  if (!role || role.role !== "admin") redirect("/tableau");

  const id = Number(valeur(formData, "compteId"));
  const decision = valeur(formData, "decision");
  if (!Number.isSafeInteger(id) || id <= 0 || !["approuve", "refuse"].includes(decision)) {
    redirect("/responsables?erreur=invalide");
  }

  const miseAJour = await lireBase(() =>
    db()`update comptes_responsables
      set statut = ${decision}, traite_le = now()
      where id = ${id} and statut = 'en_attente' returning id`,
  );
  if (!miseAJour.ok) redirect("/responsables?erreur=indisponible");
  if (!miseAJour.donnees.length) redirect("/responsables?erreur=deja-traite");
  await noter(decision === "approuve" ? "Compte responsable approuvé" : "Demande responsable refusée");
  revalidatePath("/responsables");
  redirect("/responsables");
}

export async function traiterDemandeCommunaute(formData: FormData) {
  const session = await sessionUtilisateur();
  if (!session || session.role !== "admin") redirect("/tableau");

  const id = Number(valeur(formData, "demandeId"));
  const decision = valeur(formData, "decision");
  if (!Number.isSafeInteger(id) || id <= 0 || !["approuve", "refuse"].includes(decision)) {
    redirect("/responsables?demande=invalide");
  }

  if (decision === "refuse") {
    const refus = await lireBase(() =>
      db()`update demandes_communautes
        set statut = 'refuse', traite_le = now()
        where id = ${id} and statut = 'en_attente'
        returning id`,
    );
    if (!refus.ok) redirect("/responsables?demande=indisponible");
    if (!refus.donnees.length) redirect("/responsables?demande=traitee");
    await noter("Demande de communauté refusée");
    revalidatePath("/responsables");
    redirect("/responsables?demande=refusee");
  }

  const lectureDemande = await lireBase(() =>
    db()`select type, email_demandeur, titre_evenement
      from demandes_communautes
      where id = ${id} and statut = 'en_attente'
      limit 1`,
  );
  if (!lectureDemande.ok) redirect("/responsables?demande=indisponible");
  const demande = lectureDemande.donnees[0];
  if (!demande) redirect("/responsables?demande=traitee");

  if (demande.type === "responsable") {
    const compteExistant = await lireBase(() =>
      db()`select id from comptes_responsables
        where lower(email) = ${String(demande.email_demandeur).toLowerCase()}
        limit 1`,
    );
    if (!compteExistant.ok) redirect("/responsables?demande=indisponible");
    if (compteExistant.donnees.length) redirect("/responsables?demande=email-existe");
  }

  if (
    demande.type === "evenement" &&
    String(demande.titre_evenement).toLocaleLowerCase("fr") === "atelier notion"
  ) {
    const doublon = await lireBase(() =>
      db()`select id from evenements
        where lower(btrim(titre)) = lower(btrim(${String(demande.titre_evenement)}))
        limit 1`,
    );
    if (!doublon.ok) redirect("/responsables?demande=indisponible");
    if (doublon.donnees.length) redirect("/responsables?demande=atelier-notion-existe");
  }

  const approbation = await lireBase(() =>
    db()`with demande as materialized (
        select id, type, nom_communaute, nom_demandeur, email_demandeur,
          mot_de_passe_hash, titre_evenement, date_evenement, heure_debut,
          heure_fin, participants_max, theme, banniere_url, a_la_une
        from demandes_communautes
        where id = ${id} and statut = 'en_attente'
        for update
      ),
      nouvelle_communaute as (
        insert into communautes (nom, domaine)
        select nom_communaute, 'Communauté tech' from demande
        returning id
      ),
      nouveau_compte as (
        insert into comptes_responsables
          (nom, email, mot_de_passe_hash, communaute_id, statut, traite_le)
        select d.nom_demandeur, d.email_demandeur, d.mot_de_passe_hash,
          c.id, 'approuve', now()
        from demande d cross join nouvelle_communaute c
        where d.type = 'responsable'
        returning id
      ),
      nouvel_evenement as (
        insert into evenements
          (communaute_id, titre, date_evenement, participants, compte_rendu,
           heure_debut, heure_fin, participants_max, theme, banniere_url, a_la_une)
        select c.id, d.titre_evenement, d.date_evenement, 0, null,
          d.heure_debut, d.heure_fin, d.participants_max, d.theme,
          d.banniere_url, d.a_la_une
        from demande d cross join nouvelle_communaute c
        where d.type = 'evenement'
        returning id
      ),
      decision as (
        update demandes_communautes
        set statut = 'approuve', traite_le = now()
        where id in (select id from demande) and statut = 'en_attente'
        returning id
      )
      select id from decision`,
  );
  if (!approbation.ok) redirect("/responsables?demande=indisponible");
  if (!approbation.donnees.length) redirect("/responsables?demande=traitee");

  await noter(
    demande.type === "responsable"
      ? "Nouvelle communauté et compte responsable approuvés"
      : "Nouvelle communauté et événement approuvés",
  );
  revalidatePath("/responsables");
  revalidatePath("/communautes");
  revalidatePath("/evenements");
  redirect("/responsables?demande=approuvee");
}

export type EtatCreationEvenement = {
  erreur?: "invalide" | "conflit-date" | "atelier-notion-existe" | "migration-requise" | "indisponible";
  succes?: boolean;
  demandeEnAttente?: boolean;
};

export async function ajouterEvenement(
  _etat: EtatCreationEvenement,
  formData: FormData,
): Promise<EtatCreationEvenement> {
  const session = await sessionUtilisateur();
  if (!session) redirect("/connexion");

  const choixCommunaute = valeur(formData, "communauteId");
  const demandeNouvelleCommunaute = choixCommunaute === "autre";
  const nomCommunaute = valeur(formData, "nomCommunaute").slice(0, 120);
  const communauteId = session.role === "admin"
    ? Number(choixCommunaute)
    : session.communityId;
  const titre = valeur(formData, "titre").slice(0, 180);
  const date = valeur(formData, "date");
  const heureDebut = valeur(formData, "heureDebut");
  const heureFin = valeur(formData, "heureFin");
  const theme = valeur(formData, "theme").slice(0, 180);
  const participantsMaximum = Number(valeur(formData, "participantsMaximum"));
  const participants = valeur(formData, "participants") === ""
    ? 0
    : Number(valeur(formData, "participants"));
  const banniere = valeur(formData, "banniere").slice(0, 2048);
  const compteRendu =
    session.role === "admin" ? valeur(formData, "compteRendu").slice(0, 2000) : "";
  const confirmerConflit = valeur(formData, "confirmerConflit") === "oui";
  const dateValide = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
  const urlValide = !banniere || (() => {
    try {
      const url = new URL(banniere);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  })();

  if (
    (!demandeNouvelleCommunaute &&
      (communauteId === null ||
        !Number.isSafeInteger(communauteId) ||
        communauteId <= 0)) ||
    (demandeNouvelleCommunaute && nomCommunaute.length < 2) ||
    titre.length < 2 ||
    !dateValide ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(heureDebut) ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(heureFin) ||
    heureFin <= heureDebut ||
    !theme ||
    !Number.isSafeInteger(participantsMaximum) ||
    participantsMaximum < 1 ||
    participantsMaximum > 100000 ||
    !Number.isSafeInteger(participants) ||
    participants < 0 ||
    participants > 100000 ||
    !urlValide
  ) {
    return { erreur: "invalide" };
  }

  if (!demandeNouvelleCommunaute) {
    const [communaute] = await db()`select id from communautes where id = ${communauteId} limit 1`;
    if (!communaute) return { erreur: "invalide" };
  }

  if (titre.toLocaleLowerCase("fr") === "atelier notion") {
    const doublon = await db()`select id from evenements
      where lower(titre) = lower(${titre}) limit 1`;
    if (doublon.length) {
      await noter("Tentative de doublon Atelier Notion");
      return { erreur: "atelier-notion-existe" };
    }
  }

  const conflits = await db()`select id from evenements
    where date_evenement = ${date}::date limit 1`;
  if (conflits.length && !confirmerConflit) return { erreur: "conflit-date" };

  const aLaUne = valeur(formData, "aLaUne") === "on";
  const insertion = await lireBase(() =>
    demandeNouvelleCommunaute
      ? db()`insert into demandes_communautes
          (type, nom_communaute, nom_demandeur, titre_evenement, date_evenement,
           heure_debut, heure_fin, participants_max, theme, banniere_url, a_la_une)
          values ('evenement', ${nomCommunaute}, 'Proposition via espace responsable',
            ${titre}, ${date}::date, ${heureDebut}::time, ${heureFin}::time,
            ${participantsMaximum}, ${theme}, ${banniere || null}, ${aLaUne})
          returning id`
      : db()`insert into evenements
          (communaute_id, titre, date_evenement, participants, compte_rendu,
           heure_debut, heure_fin, participants_max, theme, banniere_url, a_la_une)
          values (${communauteId}, ${titre}, ${date}::date, ${participants}, ${compteRendu},
           ${heureDebut}::time, ${heureFin}::time, ${participantsMaximum}, ${theme},
           ${banniere || null}, ${aLaUne})`,
  );
  if (!insertion.ok) {
    return { erreur: insertion.erreur === "schema" ? "migration-requise" : "indisponible" };
  }
  if (demandeNouvelleCommunaute && !insertion.donnees.length) {
    return { erreur: "indisponible" };
  }
  await noter(
    demandeNouvelleCommunaute
      ? `Demande événement pour nouvelle communauté : ${titre}`
      : `Ajout événement : ${titre}`,
  );
  revalidatePath("/evenements");
  revalidatePath("/communautes");
  return { succes: true, demandeEnAttente: demandeNouvelleCommunaute };
}

export async function ajouterCommunaute(formData: FormData) {
  const responsable = await sessionUtilisateur();
  if (!responsable || responsable.role !== "admin") redirect("/tableau");
  const nom = valeur(formData, "nom").slice(0, 120);
  const domaine = valeur(formData, "domaine").slice(0, 180);
  const referent = valeur(formData, "referent_nom").slice(0, 120);
  const email = valeur(formData, "referent_email").toLowerCase().slice(0, 254);
  const consentement = valeur(formData, "consentement") === "on";
  if (!nom || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !consentement) {
    redirect("/communautes?erreur=invalide");
  }
  await db()`insert into communautes (nom, domaine, referent_nom, referent_email, consentement)
    values (${nom}, ${domaine || null}, ${referent || null}, ${email || null}, ${consentement})`;
  await noter(`Ajout communauté : ${nom}`);
  revalidatePath("/communautes");
  redirect("/communautes");
}

export async function ajouterConvention(formData: FormData) {
  const admin = await sessionUtilisateur();
  if (!admin || admin.role !== "admin") redirect("/tableau");
  const communauteId = Number(valeur(formData, "communaute"));
  const objet = valeur(formData, "objet").slice(0, 300);
  const signature = valeur(formData, "signature");
  const echeance = valeur(formData, "echeance");
  if (!Number.isSafeInteger(communauteId) || !objet || !signature || !echeance || echeance < signature) {
    redirect("/conventions?erreur=invalide");
  }
  await db()`insert into conventions (communaute_id, objet, date_signature, date_echeance)
    values (${communauteId}, ${objet}, ${signature}, ${echeance})`;
  await noter(`Ajout convention : ${objet}`);
  revalidatePath("/conventions");
  redirect("/conventions");
}

export async function deconnecter() {
  const session = await sessionUtilisateur();
  if (!session) redirect("/connexion");
  (await cookies()).delete("session");
  await journaliser(session.role, "Déconnexion");
  redirect("/");
}
