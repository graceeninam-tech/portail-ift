"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import UiIcon from "../ui-icon";
import type { EvenementPublic } from "./event-types";

type Communaute = { id: number; nom: string };
type Filtre = "tous" | "a-venir" | "a-la-une";

function estAVenir(event: EvenementPublic, aujourdHui: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(event.dateISO) && event.dateISO >= aujourdHui;
}

function trierParDate(a: EvenementPublic, b: EvenementPublic) {
  return a.dateISO.localeCompare(b.dateISO) || a.debut.localeCompare(b.debut);
}

export default function EventExplorer({
  evenements,
  communautes,
  aujourdHui,
  afficherVide,
}: {
  evenements: EvenementPublic[];
  communautes: Communaute[];
  aujourdHui: string;
  afficherVide: boolean;
}) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [communauteId, setCommunauteId] = useState("toutes");
  const evenementsFiltres = evenements
    .filter((event) => communauteId === "toutes" || String(event.communauteId) === communauteId)
    .filter((event) =>
      filtre === "tous" ||
      (filtre === "a-venir" && estAVenir(event, aujourdHui)) ||
      (filtre === "a-la-une" && event.aLaUne),
    );
  const aLaUne = evenementsFiltres
    .filter((event) => event.aLaUne && estAVenir(event, aujourdHui))
    .sort(trierParDate);
  const idsALaUne = new Set(aLaUne.map((event) => event.id));
  const autres = evenementsFiltres
    .filter((event) => !idsALaUne.has(event.id))
    .sort((a, b) => {
      const aVient = estAVenir(a, aujourdHui);
      const bVient = estAVenir(b, aujourdHui);
      if (aVient !== bVient) return aVient ? -1 : 1;
      return aVient ? trierParDate(a, b) : trierParDate(b, a);
    });

  function carteEvenement(event: EvenementPublic) {
    return (
      <li className={`record-card public-event-card${event.aLaUne ? " public-event-card--featured" : ""}`} key={event.id}>
        {event.banniere && (
          <a
            className="event-poster-link"
            href={event.banniere}
            target="_blank"
            rel="noreferrer"
            aria-label={`Ouvrir l’affiche de ${event.titre} dans un nouvel onglet`}
          >
            <Image
              className="event-banner"
              src={event.banniere}
              alt={`Affiche : ${event.titre}`}
              width={960}
              height={540}
              unoptimized
            />
            <span>Ouvrir l’affiche <UiIcon name="arrow-up-right" /></span>
          </a>
        )}
        <div className="record-card-copy">
          {event.aLaUne && <span className="featured-badge">À la une</span>}
          <h3 className="event-card-title">
            <Link href={`/evenements/${event.id}`}>{event.titre}</Link>
          </h3>
          <div className="record-meta">
            {event.jour}{event.debut ? ` · ${event.debut}${event.fin ? `–${event.fin}` : ""}` : ""}
            {` · ${event.communauteNom}`}
            {event.participants > 0 && ` · ${event.participants} participants`}
            {event.participantsMaximum > 0 && ` · Jusqu’à ${event.participantsMaximum} personnes`}
          </div>
          {event.theme && <p>{event.theme}</p>}
          {event.compteRendu && <p className="event-notes">{event.compteRendu}</p>}
          <div className="event-card-actions">
            <Link className="dashboard-link" href={`/evenements/${event.id}`}>
              Détails du rendez-vous <UiIcon name="arrow-up-right" />
            </Link>
            {event.communauteId > 0 && (
              <Link className="dashboard-link" href={`/communautes/${event.communauteId}`}>
                Voir la communauté <UiIcon name="arrow-up-right" />
              </Link>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <div className="event-explorer">
      <div className="event-filter-bar">
        <div className="event-filter-options" aria-label="Filtrer les événements">
          {([
            ["tous", "Tous"],
            ["a-venir", "À venir"],
            ["a-la-une", "À la une"],
          ] as const).map(([value, label]) => (
            <button
              className={filtre === value ? "event-filter-button event-filter-button--active" : "event-filter-button"}
              type="button"
              key={value}
              aria-pressed={filtre === value}
              onClick={() => setFiltre(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="event-community-filter">
          Communauté
          <select value={communauteId} onChange={(event) => setCommunauteId(event.target.value)}>
            <option value="toutes">Toutes</option>
            {communautes.map((communaute) => (
              <option value={communaute.id} key={communaute.id}>{communaute.nom}</option>
            ))}
          </select>
        </label>
      </div>

      {aLaUne.length > 0 && (
        <section className="featured-events-section">
          <h3>À la une · prochains rendez-vous</h3>
          <ul className="record-list">{aLaUne.map(carteEvenement)}</ul>
        </section>
      )}
      {autres.length > 0 ? (
        <section className="event-results-section">
          <h3>{aLaUne.length ? "Autres rendez-vous" : "Rendez-vous"}</h3>
          <ul className="record-list">{autres.map(carteEvenement)}</ul>
        </section>
      ) : aLaUne.length === 0 && afficherVide ? (
        <p className="form-note">Aucun événement ne correspond à ces filtres.</p>
      ) : null}
    </div>
  );
}
