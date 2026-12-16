import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cadre from "../../cadre";
import CommunityImage from "../../community-image";
import PortalLoading from "../../portal-loading";
import UiIcon from "../../ui-icon";
import { db, lireBase, utilisateurOptionnel } from "@/lib/base";
import { communautesInitiales } from "@/lib/communautes-initiales";

type Props = { params: Promise<{ id: string }> };

type EvenementPublic = {
  id: number;
  titre: string;
  participants: number;
  jour: string;
  debut: string;
  fin: string;
  participants_max: number | null;
  theme: string;
  banniere_url: string | null;
  a_la_une: boolean;
};

function texte(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function nombre(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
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

export default function DetailCommunaute({ params }: Props) {
  return (
    <Suspense fallback={<PortalLoading titre="Communauté" currentPath="/communautes" />}>
      <ContenuCommunaute params={params} />
    </Suspense>
  );
}

async function ContenuCommunaute({ params }: Props) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const communauteId = Number(id);
  if (!Number.isSafeInteger(communauteId)) notFound();

  const role = await utilisateurOptionnel();
  const [lectureCommunaute, lectureEvenements] = await Promise.all([
    lireBase(() =>
      db()`select id, nom, domaine from communautes where id = ${communauteId} limit 1`,
    ),
    lireBase(() =>
      db()`select id, titre, participants,
          to_char(date_evenement, 'DD/MM/YYYY') as jour,
          to_char(heure_debut, 'HH24:MI') as debut,
          to_char(heure_fin, 'HH24:MI') as fin,
          participants_max, theme, banniere_url, a_la_une
        from evenements
        where communaute_id = ${communauteId}
        order by date_evenement desc, heure_debut desc`,
    ),
  ]);
  const communauteBase =
    lectureCommunaute.ok && lectureCommunaute.donnees.length
      ? lectureCommunaute.donnees[0]
      : null;
  const communauteInitiale = communautesInitiales.find((item) => item.id === communauteId);

  if (lectureCommunaute.ok && !communauteBase && !communauteInitiale) notFound();
  if (!communauteBase && !communauteInitiale) {
    return (
      <Cadre role={role ?? undefined} titre="Communauté indisponible" currentPath="/communautes">
        <p className="form-note form-note--error" role="alert">
          {!lectureCommunaute.ok && lectureCommunaute.erreur === "schema"
            ? "La table des communautés n’est pas disponible dans Neon. Les données initiales ne couvrent que les fiches 1 à 5."
            : "Neon est momentanément indisponible. Réessayez plus tard."}
        </p>
      </Cadre>
    );
  }

  const nom = texte(communauteBase?.nom, communauteInitiale?.nom ?? `Communauté ${communauteId}`);
  const domaine = texte(
    communauteBase?.domaine,
    communauteInitiale?.domaine ?? "Communauté tech",
  );
  let evenements: EvenementPublic[] = [];
  let erreurEvenements: "schema" | "indisponible" | "initiale" | null = null;

  if (communauteBase) {
    if (lectureEvenements.ok) {
      evenements = lectureEvenements.donnees.map((event) => ({
        id: nombre(event.id),
        titre: texte(event.titre, "Événement sans titre"),
        participants: nombre(event.participants),
        jour: texte(event.jour, "Date à confirmer"),
        debut: texte(event.debut, ""),
        fin: texte(event.fin, ""),
        participants_max: event.participants_max == null ? null : nombre(event.participants_max),
        theme: texte(event.theme, ""),
        banniere_url: urlAffiche(event.banniere_url),
        a_la_une: event.a_la_une === true,
      }));
    } else if (lectureEvenements.erreur === "schema") {
      const lectureHistorique = await lireBase(() =>
        db()`select id, titre, participants,
            to_char(date_evenement, 'DD/MM/YYYY') as jour
          from evenements
          where communaute_id = ${communauteId}
          order by date_evenement desc`,
      );
      if (lectureHistorique.ok) {
        evenements = lectureHistorique.donnees.map((event) => ({
          id: nombre(event.id),
          titre: texte(event.titre, "Événement sans titre"),
          participants: nombre(event.participants),
          jour: texte(event.jour, "Date à confirmer"),
          debut: "",
          fin: "",
          participants_max: null,
          theme: "",
          banniere_url: null,
          a_la_une: false,
        }));
        erreurEvenements = "schema";
      } else {
        erreurEvenements = lectureHistorique.erreur;
      }
    } else {
      erreurEvenements = lectureEvenements.erreur;
    }
  } else {
    erreurEvenements = lectureCommunaute.ok ? "initiale" : lectureCommunaute.erreur;
  }

  return (
    <Cadre role={role ?? undefined} titre={nom} currentPath="/communautes">
      <div className="page-content">
        {(!communauteBase || !lectureCommunaute.ok) && (
          <p className="form-note form-note--error" role="status">
            {lectureCommunaute.ok
              ? "Cette fiche de référence n’est pas encore enregistrée dans Neon. Elle est affichée en lecture seule."
              : lectureCommunaute.erreur === "schema"
                ? "Le schéma des communautés n’est pas disponible. Une fiche de référence est affichée en lecture seule."
                : "Neon est indisponible. Une fiche de référence est affichée en lecture seule."}
          </p>
        )}
        <section className="glass-panel community-detail">
          <CommunityImage name={nom} context={domaine} />
          <div>
            <p className="eyebrow">{domaine}</p>
            <h2>{nom}</h2>
            <p>Retrouvez les rendez-vous publics de cette communauté.</p>
          </div>
        </section>
        <section className="glass-panel">
          <h2>Événements <span className="info-badge">{evenements.length} rendez-vous</span></h2>
          {erreurEvenements && (
            <p className="form-note form-note--error" role="status">
              {erreurEvenements === "schema"
                ? "Les événements historiques restent visibles. Appliquez la migration Neon pour les horaires, thèmes et affiches."
                : erreurEvenements === "initiale"
                  ? "Aucun événement n’est associé à cette fiche de référence locale."
                  : "Les événements n’ont pas pu être chargés depuis Neon."}
            </p>
          )}
          {evenements.length ? (
            <ul className="record-list">
              {evenements.map((event) => (
                <li className="record-card public-event-card" key={`${event.id}-${event.titre}`}>
                  {event.a_la_une && <span className="featured-badge">À la une</span>}
                  {event.banniere_url && (
                    <a className="event-poster-link" href={event.banniere_url} target="_blank" rel="noreferrer">
                      <Image className="event-banner" src={event.banniere_url} alt={`Affiche : ${event.titre}`} width={960} height={540} unoptimized />
                      <span>Ouvrir l’affiche <UiIcon name="arrow-up-right" /></span>
                    </a>
                  )}
                  <strong><Link href={`/evenements/${event.id}`}>{event.titre}</Link></strong>
                  <div className="record-meta">
                    {event.jour}
                    {event.debut && ` · ${event.debut}${event.fin ? `–${event.fin}` : ""}`}
                    {event.participants_max && ` · Jusqu’à ${event.participants_max} personnes`}
                    {event.participants > 0 && ` · ${event.participants} participants`}
                  </div>
                  {event.theme && <p>{event.theme}</p>}
                  <Link className="dashboard-link" href={`/evenements/${event.id}`}>
                    Détails du rendez-vous <UiIcon name="arrow-up-right" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : !erreurEvenements ? (
            <p className="form-note">Aucun événement n’est encore publié pour cette communauté.</p>
          ) : null}
          <Link className="dashboard-link" href="/evenements">
            Voir tous les événements <UiIcon name="arrow-up-right" />
          </Link>
        </section>
      </div>
    </Cadre>
  );
}
