"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, signer, utilisateur, journaliser } from "@/lib/base";

const texte = (f: FormData, nom: string) => String(f.get(nom) ?? "").trim().slice(0, 2000);

export async function connecter(f: FormData) {
  const role = texte(f, "role") === "admin" ? "admin" : "responsable";
  const attendu = role === "admin" ? process.env.ADMIN_PASSWORD : process.env.RESP_PASSWORD;
  if (!attendu || texte(f, "motdepasse") !== attendu) {
    await journaliser(role, "Échec de connexion");
    redirect("/connexion?erreur=1");
  }
  const valeur = role + "." + (Date.now() + 8 * 3600 * 1000);
  (await cookies()).set("session", valeur + "." + signer(valeur), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/",
  });
  await journaliser(role, "Connexion");
  redirect("/tableau");
}

export async function deconnecter() {
  const qui = await utilisateur();
  (await cookies()).delete("session");
  await journaliser(qui, "Déconnexion");
  redirect("/");
}

export async function ajouterCommunaute(f: FormData) {
  const qui = await utilisateur(true);
  if (!texte(f, "nom") || f.get("consentement") !== "on") return;
  await db()`insert into communautes (nom, domaine, referent_nom, referent_email, consentement)
    values (${texte(f, "nom")}, ${texte(f, "domaine")}, ${texte(f, "referent_nom")}, ${texte(f, "referent_email")}, true)`;
  await journaliser(qui, "Ajout communauté : " + texte(f, "nom"));
  revalidatePath("/communautes");
}

export async function ajouterEvenement(f: FormData) {
  const qui = await utilisateur();
  // Le responsable de démonstration gère uniquement la communauté n° 1
  const communaute = qui === "admin" ? Number(f.get("communaute")) : 1;
  const titre = texte(f, "titre");
  const date = texte(f, "date");
  if (!communaute || !titre || !date) return;
  if (titre.toLowerCase() === "atelier notion") {
    const existant = await db()`select id from evenements where lower(btrim(titre)) = 'atelier notion' limit 1`;
    if (existant.length) {
      await journaliser(qui, "Tentative de doublon Atelier Notion");
      redirect("/evenements?erreur=atelier-notion-existe");
    }
  }
  await db()`insert into evenements (communaute_id, titre, date_evenement, participants, compte_rendu)
    values (${communaute}, ${titre}, ${date}, ${Math.max(0, Number(f.get("participants")) || 0)}, ${texte(f, "compte_rendu")})`;
  await journaliser(qui, "Ajout événement : " + titre);
  revalidatePath("/evenements");
}

export async function ajouterConvention(f: FormData) {
  const qui = await utilisateur(true);
  if (!texte(f, "objet") || !texte(f, "signature") || !texte(f, "echeance")) return;
  await db()`insert into conventions (communaute_id, objet, date_signature, date_echeance)
    values (${Number(f.get("communaute"))}, ${texte(f, "objet")}, ${texte(f, "signature")}, ${texte(f, "echeance")})`;
  await journaliser(qui, "Ajout convention : " + texte(f, "objet"));
  revalidatePath("/conventions");
}
