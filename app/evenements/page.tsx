import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
import PortalLoading from "../portal-loading";
import EventForm from "./event-form";
import { db, lireBase, sessionUtilisateur } from "@/lib/base";
import { communautesInitiales } from "@/lib/communautes-initiales";

type Communaute = { id: number; nom: string };
type Evenement = {
  id: number;
  titre: string;
  participants: number;
  compteRendu: string;
  participantsMaximum: number;
  theme: string;
  banniere: string | null;
  jour: string;
  debut: string;
  fin: string;
  communauteId: number;
  communauteNom: string;
};

function nombre(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function texte(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function urlAffiche(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function normaliserEvenement(event: Record<string, unknown>): Evenement {
  return {
    id: nombre(event.id),
    titre: texte(event.titre, "Événement sans titre"),
    participants: nombre(event.participants),
    compteRendu: texte(event.compte_rendu, ""),
    participantsMaximum: nombre(event.participants_max),
    theme: texte(event.theme, ""),
    banniere: urlAffiche(event.banniere_url),
    jour: texte(event.jour, "Date à confirmer"),
    debut: texte(event.debut, ""),
    fin: texte(event.fin, ""),
    communauteId: nombre(event.communaute_id),
    communauteNom: texte(event.nom, "Communauté"),
  };
}

export default function Evenements() {
  return (
    <Suspense fallback={<PortalLoading titre="Événements" currentPath="/evenements" />}>
      <ContenuEvenements />
    </Suspense>
  );
}

async function ContenuEvenements() {
  const session = await sessionUtilisateur();
  const [lectureCommunautes, lectureDates] = await Promise.all([
    lireBase(() => db()`select id, nom from communautes order by id`),
    lireBase(() =>
      db()`select distinct to_char(date_evenement, 'YYYY-MM-DD') as jour from evenements`,
    ),
  ]);
  const role = session?.role;
  const communautesReelles: Communaute[] = lectureCommunautes.ok
    ? lectureCommunautes.donnees
        .map((communaute) => ({
          id: nombre(communaute.id),
          nom: texte(communaute.nom, `Communauté ${communaute.id}`),
        }))
        .filter((communaute) => communaute.id > 0)
    : [];
  const idsReels = new Set(communautesReelles.map((communaute) => communaute.id));
  const communautesInitialesManquantes = communautesInitiales.filter(
    (communaute) => !idsReels.has(communaute.id),
  );
  const communautesAffichees = [
    ...communautesReelles,
    ...communautesInitialesManquantes.map(({ id, nom }) => ({ id, nom })),
  ].sort((a, b) => a.id - b.id);

  const datesOccupees = lectureDates.ok
    ? lectureDates.donnees
        .map((resultat) => texte(resultat.jour, ""))
        .filter(Boolean)
    : [];

  const lectureEvenements = await lireBase(() =>
    role === "admin"
      ? db()`select e.id, e.titre, e.compte_rendu, e.participants, e.participants_max, e.theme, e.banniere_url,
          to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
          to_char(e.heure_debut, 'HH24:MI') as debut,
          to_char(e.heure_fin, 'HH24:MI') as fin,
          c.id as communaute_id, c.nom
        from evenements e join communautes c on c.id = e.communaute_id
        order by e.date_evenement desc, e.heure_debut desc`
      : db()`select e.id, e.titre, null::text as compte_rendu, e.participants, e.participants_max, e.theme, e.banniere_url,
          to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
          to_char(e.heure_debut, 'HH24:MI') as debut,
          to_char(e.heure_fin, 'HH24:MI') as fin,
          c.id as communaute_id, c.nom
        from evenements e join communautes c on c.id = e.communaute_id
        where ${role !== "responsable"} or c.id = ${session?.communityId ?? 0}
        order by e.date_evenement desc, e.heure_debut desc`,
  );

  let evenements: Evenement[] = [];
  let schemaEvenementsPret = false;
  let erreurEvenements: "schema" | "indisponible" | null = null;
  if (lectureEvenements.ok) {
    schemaEvenementsPret = true;
    evenements = lectureEvenements.donnees.map((event) =>
      normaliserEvenement(event as Record<string, unknown>),
    );
  } else if (lectureEvenements.erreur === "schema") {
    const lectureHistorique = await lireBase(() =>
      role === "admin"
        ? db()`select e.id, e.titre, e.compte_rendu, e.participants,
            to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
            c.id as communaute_id, c.nom
          from evenements e join communautes c on c.id = e.communaute_id
          order by e.date_evenement desc`
        : db()`select e.id, e.titre, null::text as compte_rendu, e.participants,
            to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
            c.id as communaute_id, c.nom
          from evenements e join communautes c on c.id = e.communaute_id
          where ${role !== "responsable"} or c.id = ${session?.communityId ?? 0}
          order by e.date_evenement desc`,
    );
    if (lectureHistorique.ok) {
      evenements = lectureHistorique.donnees.map((event) =>
        normaliserEvenement(event as Record<string, unknown>),
      );
      erreurEvenements = "schema";
    } else {
      erreurEvenements = lectureHistorique.erreur;
    }
  } else {
    erreurEvenements = lectureEvenements.erreur;
  }

  const communauteResponsableExiste =
    role !== "responsable" ||
    communautesReelles.some((communaute) => communaute.id === session?.communityId);
  const formulaireDisponible =
    role !== undefined &&
    schemaEvenementsPret &&
    lectureDates.ok &&
    lectureCommunautes.ok &&
    communauteResponsableExiste &&
    (role !== "admin" || communautesReelles.length > 0);

  return (
    <Cadre role={role} titre="Événements" currentPath="/evenements">
      <div className="page-content">
        {(!lectureCommunautes.ok || communautesInitialesManquantes.length > 0) && (
          <p className="form-note form-note--error" role="status">
            {!lectureCommunautes.ok
              ? "Les communautés de Neon ne sont pas disponibles. Les fiches initiales sont affichées en lecture seule."
              : "Certaines communautés sont absentes de Neon. Des fiches initiales sont affichées pour la consultation."}
          </p>
        )}
        {erreurEvenements && (
          <p className="form-note form-note--error" role="status">
            {erreurEvenements === "schema"
              ? "Les événements existants sont affichés avec les champs historiques. Appliquez la migration Neon pour activer le formulaire complet."
              : "Les événements n’ont pas pu être chargés depuis Neon. Réessayez plus tard."}
          </p>
        )}
        {!lectureDates.ok && (
          <p className="form-note form-note--error" role="status">
            La vérification des dates n’est pas disponible ; la création est temporairement désactivée.
          </p>
        )}
        {role && formulaireDisponible ? (
          <section className="page-form">
            <h2>Proposer un événement</h2>
            <EventForm role={role} communautes={communautesReelles} datesOccupees={datesOccupees} />
          </section>
        ) : role ? (
          <section className="glass-panel">
            <p className="form-note form-note--error" role="status">
              {erreurEvenements === "schema"
                ? "Le schéma des événements doit être mis à jour dans Neon avant de pouvoir enregistrer un événement."
                : role === "responsable" && !communauteResponsableExiste
                  ? "La communauté associée à ce compte n’est pas présente dans Neon. La création est désactivée."
                  : "Le formulaire est momentanément indisponible car les données de référence ne sont pas toutes accessibles."}
            </p>
          </section>
        ) : (
          <section className="glass-panel public-event-intro">
            <div>
              <h2>Des rendez-vous ouverts à tous</h2>
              <p>Consultez les activités publiques des communautés tech de Lomé.</p>
            </div>
            <Link href="/connexion" className="dashboard-link">Espace responsable <UiIcon name="arrow-up-right" /></Link>
          </section>
        )}
        <section className="glass-panel">
          <h2>Les rendez-vous <span className="info-badge">{evenements.length} événements</span></h2>
          {evenements.length ? (
            <ul className="record-list">
              {evenements.map((event) => (
                <li className="record-card public-event-card" key={`${event.id}-${event.titre}`}>
                  {event.banniere && (
                    <Image
                      className="event-banner"
                      src={event.banniere}
                      alt={`Affiche : ${event.titre}`}
                      width={960}
                      height={540}
                      unoptimized
                    />
                  )}
                  <div className="record-card-copy">
                    <strong>{event.titre}</strong>
                    <div className="record-meta">
                      {event.jour} · {event.debut}{event.fin ? `–${event.fin}` : ""}
                      {` · ${event.communauteNom}`}
                      {event.participants > 0 && ` · ${event.participants} participants`}
                      {event.participantsMaximum > 0 && ` · Jusqu’à ${event.participantsMaximum} personnes`}
                    </div>
                    {event.theme && <p>{event.theme}</p>}
                    {role === "admin" && event.compteRendu && <p className="event-notes">{event.compteRendu}</p>}
                    {event.communauteId > 0 && (
                      <Link className="dashboard-link" href={`/communautes/${event.communauteId}`}>
                        Voir la communauté <UiIcon name="arrow-up-right" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : !erreurEvenements ? (
            <p className="form-note">Aucun événement n’est encore enregistré.</p>
          ) : null}
        </section>
        <section className="glass-panel">
          <h2>Explorer les communautés</h2>
          {communautesAffichees.length ? (
            <ul className="record-list">
              {communautesAffichees.map((communaute) => (
                <li className="record-card record-card--image" key={communaute.id}>
                  <CommunityImage name={communaute.nom} context="Communauté tech" />
                  <div className="record-card-copy">
                    <strong>{communaute.nom}</strong>
                    <Link className="dashboard-link" href={`/communautes/${communaute.id}`}>
                      Voir les événements <UiIcon name="arrow-up-right" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="form-note">Aucune communauté n’est disponible pour le moment.</p>
          )}
        </section>
      </div>
    </Cadre>
  );
}
