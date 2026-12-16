import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
import EventForm from "./event-form";
import { db, sessionUtilisateur } from "@/lib/base";

export default function Evenements() {
  return (
    <Suspense fallback={<p className="p-4">Chargement des événements…</p>}>
      <ContenuEvenements />
    </Suspense>
  );
}

async function ContenuEvenements() {
  const session = await sessionUtilisateur();
  const role = session?.role;
  const resultatsCommunautes = await db()`select id, nom from communautes order by id`;
  const communautes = resultatsCommunautes.map((communaute) => ({
    id: Number(communaute.id),
    nom: String(communaute.nom),
  }));
  const resultatsDates = await db()`select distinct to_char(date_evenement, 'YYYY-MM-DD') as jour from evenements`;
  const datesOccupees = resultatsDates.map((resultat) => String(resultat.jour));
  const evenements = role === "admin"
    ? await db()`select e.id, e.titre, e.compte_rendu, e.participants, e.participants_max, e.theme, e.banniere_url,
        to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
        to_char(e.heure_debut, 'HH24:MI') as debut,
        to_char(e.heure_fin, 'HH24:MI') as fin,
        c.id as communaute_id, c.nom
      from evenements e join communautes c on c.id = e.communaute_id
      order by e.date_evenement desc, e.heure_debut desc`
    : await db()`select e.id, e.titre, null::text as compte_rendu, e.participants, e.participants_max, e.theme, e.banniere_url,
        to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
        to_char(e.heure_debut, 'HH24:MI') as debut,
        to_char(e.heure_fin, 'HH24:MI') as fin,
        c.id as communaute_id, c.nom
      from evenements e join communautes c on c.id = e.communaute_id
      where ${role !== "responsable"} or c.id = ${session?.communityId ?? 0}
      order by e.date_evenement desc, e.heure_debut desc`;

  return (
    <Cadre role={role} titre="Événements" currentPath="/evenements">
      <div className="page-content">
        {role ? (
          <section className="page-form">
            <h2>Proposer un événement</h2>
            <EventForm role={role} communautes={communautes} datesOccupees={datesOccupees} />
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
                <li className="record-card public-event-card" key={event.id}>
                  {event.banniere_url && (
                    <Image className="event-banner" src={event.banniere_url} alt={`Affiche : ${event.titre}`} width={960} height={540} unoptimized />
                  )}
                  <div className="record-card-copy">
                    <strong>{event.titre}</strong>
                    <div className="record-meta">
                      {event.jour} · {event.debut}{event.fin ? `–${event.fin}` : ""}
                      {` · ${event.nom}`}
                      {event.participants > 0 && ` · ${event.participants} participants`}
                      {event.participants_max && ` · Jusqu’à ${event.participants_max} personnes`}
                    </div>
                    {event.theme && <p>{event.theme}</p>}
                    {role === "admin" && event.compte_rendu && <p className="event-notes">{event.compte_rendu}</p>}
                    <Link className="dashboard-link" href={`/communautes/${event.communaute_id}`}>
                      Voir la communauté <UiIcon name="arrow-up-right" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="form-note">Aucun événement n’est encore enregistré.</p>
          )}
        </section>
        <section className="glass-panel">
          <h2>Explorer les communautés</h2>
          <ul className="record-list">
            {communautes.map((communaute) => (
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
        </section>
      </div>
    </Cadre>
  );
}
