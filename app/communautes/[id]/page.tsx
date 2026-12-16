import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import Cadre from "../../cadre";
import CommunityImage from "../../community-image";
import UiIcon from "../../ui-icon";
import { db, utilisateurOptionnel } from "@/lib/base";

type Props = { params: Promise<{ id: string }> };

export default function DetailCommunaute({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-4">Chargement de la communauté…</p>}>
      <ContenuCommunaute params={params} />
    </Suspense>
  );
}

async function ContenuCommunaute({ params }: Props) {
  const { id } = await params;
  const communauteId = Number(id);
  if (!Number.isSafeInteger(communauteId) || communauteId <= 0) notFound();

  const role = await utilisateurOptionnel();
  const [communaute] = await db()`select id, nom, domaine from communautes where id = ${communauteId} limit 1`;
  if (!communaute) notFound();

  const evenements = await db()`select id, titre, participants,
      to_char(date_evenement, 'DD/MM/YYYY') as jour,
      to_char(heure_debut, 'HH24:MI') as debut,
      to_char(heure_fin, 'HH24:MI') as fin,
      participants_max, theme, banniere_url
    from evenements
    where communaute_id = ${communauteId}
    order by date_evenement desc, heure_debut desc`;

  return (
    <Cadre role={role ?? undefined} titre={String(communaute.nom)} currentPath="/communautes">
      <div className="page-content">
        <section className="glass-panel community-detail">
          <CommunityImage name={communaute.nom} context={communaute.domaine ?? ""} />
          <div>
            <p className="eyebrow">{communaute.domaine || "Communauté tech"}</p>
            <h2>{communaute.nom}</h2>
            <p>Retrouvez les prochains rendez-vous publics de cette communauté.</p>
          </div>
        </section>
        <section className="glass-panel">
          <h2>Événements <span className="info-badge">{evenements.length} rendez-vous</span></h2>
          {evenements.length ? (
            <ul className="record-list">
              {evenements.map((event) => (
                <li className="record-card public-event-card" key={event.id}>
                  {event.banniere_url && (
                    <Image className="event-banner" src={event.banniere_url} alt={`Affiche : ${event.titre}`} width={960} height={540} unoptimized />
                  )}
                  <strong>{event.titre}</strong>
                  <div className="record-meta">
                    {event.jour}
                    {event.debut && ` · ${event.debut}${event.fin ? `–${event.fin}` : ""}`}
                    {event.participants_max && ` · Jusqu’à ${event.participants_max} personnes`}
                    {event.participants > 0 && ` · ${event.participants} participants`}
                  </div>
                  {event.theme && <p>{event.theme}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="form-note">Aucun événement n’est encore publié pour cette communauté.</p>
          )}
          <Link className="dashboard-link" href="/evenements">
            Voir tous les événements <UiIcon name="arrow-up-right" />
          </Link>
        </section>
      </div>
    </Cadre>
  );
}
