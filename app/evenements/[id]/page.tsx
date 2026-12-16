import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cadre from "../../cadre";
import PortalLoading from "../../portal-loading";
import UiIcon from "../../ui-icon";
import { db, lireBase, utilisateurOptionnel } from "@/lib/base";

type Props = { params: Promise<{ id: string }> };

function urlAffiche(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function DetailEvenement({ params }: Props) {
  return (
    <Suspense fallback={<PortalLoading titre="Détail de l’événement" currentPath="/evenements" />}>
      <ContenuEvenement params={params} />
    </Suspense>
  );
}

async function ContenuEvenement({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();

  const role = await utilisateurOptionnel();
  const lecture = await lireBase(() =>
    db()`select e.id, e.titre, e.date_evenement,
        to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
        to_char(e.heure_debut, 'HH24:MI') as debut,
        to_char(e.heure_fin, 'HH24:MI') as fin,
        e.participants, e.participants_max, e.theme, e.banniere_url, e.a_la_une,
        c.id as communaute_id, c.nom as communaute
      from evenements e
      join communautes c on c.id = e.communaute_id
      where e.id = ${Number(id)}
      limit 1`,
  );

  let event: Record<string, unknown> | undefined;
  let erreur: "schema" | "indisponible" | null = null;
  let affichageHistorique = false;
  if (lecture.ok) {
    event = lecture.donnees[0];
  } else if (lecture.erreur === "schema") {
    const historique = await lireBase(() =>
      db()`select e.id, e.titre, e.participants,
          to_char(e.date_evenement, 'DD/MM/YYYY') as jour,
          c.id as communaute_id, c.nom as communaute
        from evenements e
        join communautes c on c.id = e.communaute_id
        where e.id = ${Number(id)}
        limit 1`,
    );
    if (historique.ok) {
      event = historique.donnees[0];
      affichageHistorique = true;
    } else {
      erreur = historique.erreur;
    }
  } else {
    erreur = lecture.erreur;
  }

  if (!event && erreur) {
    return (
      <Cadre role={role ?? undefined} titre="Événement indisponible" currentPath="/evenements">
        <p className="form-note form-note--error" role="alert">
          {erreur === "schema"
            ? "Le schéma des événements doit être mis à jour dans Neon pour afficher ce rendez-vous."
            : "Les détails de cet événement ne sont pas disponibles pour le moment."}
        </p>
        <Link className="dashboard-link" href="/evenements">Retour aux événements <UiIcon name="arrow-left" /></Link>
      </Cadre>
    );
  }

  if (!event) notFound();
  const titre = typeof event.titre === "string" && event.titre.trim()
    ? event.titre.trim()
    : "Événement sans titre";
  const jour = typeof event.jour === "string" ? event.jour : "Date à confirmer";
  const debut = typeof event.debut === "string" ? event.debut : "";
  const fin = typeof event.fin === "string" ? event.fin : "";
  const communaute = typeof event.communaute === "string" ? event.communaute : "";
  const communauteId = Number(event.communaute_id);
  const participants = Number(event.participants);
  const participantsMaximum = Number(event.participants_max);
  const theme = typeof event.theme === "string" ? event.theme : "";
  const affiche = urlAffiche(event.banniere_url);

  return (
    <Cadre role={role ?? undefined} titre="Détail du rendez-vous" currentPath="/evenements">
      <div className="page-content">
        <article className="glass-panel event-detail">
          {affichageHistorique && (
            <p className="form-note form-note--pending" role="status">
              Affichage historique : appliquez la migration Neon pour les horaires, l’affiche et la mise en avant.
            </p>
          )}
          {event.a_la_une === true && <span className="featured-badge">À la une</span>}
          <h2>{titre}</h2>
          <p className="record-meta">
            {jour}
            {debut && ` · ${debut}${fin ? `–${fin}` : ""}`}
            {communaute ? ` · ${communaute}` : ""}
          </p>
          {theme && <p>{theme}</p>}
          {participantsMaximum > 0 && <p>Jusqu’à {participantsMaximum} personnes attendues.</p>}
          {participants > 0 && <p>{participants} participants.</p>}
          {affiche && (
            <a className="event-detail-poster" href={affiche} target="_blank" rel="noreferrer">
              <Image
                className="event-banner"
                src={affiche}
                alt={`Affiche : ${titre}`}
                width={1200}
                height={800}
                unoptimized
              />
              <span>Ouvrir l’affiche originale <UiIcon name="arrow-up-right" /></span>
            </a>
          )}
          {Number.isSafeInteger(communauteId) && communauteId > 0 && (
            <Link className="dashboard-link" href={`/communautes/${communauteId}`}>
              Voir la communauté <UiIcon name="arrow-up-right" />
            </Link>
          )}
        </article>
        <Link className="dashboard-link" href="/evenements">
          <UiIcon name="arrow-left" /> Tous les événements
        </Link>
      </div>
    </Cadre>
  );
}
