"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import UiIcon from "./ui-icon";

export type NetworkCommunity = {
  nom: string;
  categorie: string;
  description: string;
  image: string;
  style: string;
};

type Selection =
  | { type: "community"; community: NetworkCommunity }
  | { type: "host" };

const descriptionHote =
  "L’Institut français du Togo accueille et accompagne les rencontres des communautés de l’écosystème tech à Lomé.";

export default function CommunityNetwork({ communities }: { communities: NetworkCommunity[] }) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function ouvrir(selectionActuelle: Selection) {
    setSelection(selectionActuelle);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }

  function fermer() {
    dialogRef.current?.close();
  }

  return (
    <>
      <div className="ecosystem-grid">
        {communities.map((community) => (
          <button
            type="button"
            className="ecosystem-card ecosystem-card--interactive"
            key={community.nom}
            aria-haspopup="dialog"
            aria-controls="network-details-dialog"
            aria-label={`Afficher les détails de ${community.nom}`}
            onClick={() => ouvrir({ type: "community", community })}
          >
            <div className={community.style}>
              <Image
                src={community.image}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 900px) 33vw, 220px"
                className="ecosystem-image"
              />
            </div>
            <div className="ecosystem-copy">
              <strong>{community.nom}</strong>
              <span className="asset-caption">{community.categorie}</span>
              <p className="ecosystem-description">{community.description}</p>
              <span className="ecosystem-preview">
                Aperçu rapide <UiIcon name="arrow-up-right" size={14} />
              </span>
            </div>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="host-card host-card--interactive"
        aria-haspopup="dialog"
        aria-controls="network-details-dialog"
        aria-label="Afficher les informations sur l’Institut français du Togo, institution hôte"
        onClick={() => ouvrir({ type: "host" })}
      >
        <div className="ecosystem-art ecosystem-art--host">
          <Image src="/ift.webp" alt="" fill sizes="100px" className="ecosystem-image" />
        </div>
        <div className="host-copy">
          <span className="asset-caption">INSTITUTION HÔTE</span>
          <strong>Institut français du Togo</strong>
          <p>{descriptionHote}</p>
        </div>
      </button>

      <dialog
        id="network-details-dialog"
        className="network-dialog"
        ref={dialogRef}
        aria-modal="true"
        aria-labelledby="network-dialog-title"
        aria-describedby="network-dialog-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) fermer();
        }}
        onClose={() => setSelection(null)}
      >
        {selection && (
          <div className="network-dialog-content">
            <div className="network-dialog-heading">
              <div>
                <span className="asset-caption">
                  {selection.type === "community" ? selection.community.categorie : "INSTITUTION HÔTE"}
                </span>
                <h2 id="network-dialog-title">
                  {selection.type === "community" ? selection.community.nom : "Institut français du Togo"}
                </h2>
              </div>
              <button type="button" className="network-dialog-close" onClick={fermer} aria-label="Fermer la fenêtre">
                <UiIcon name="x" size={18} />
              </button>
            </div>

            {selection.type === "community" ? (
              <>
                <div className={`network-dialog-image ${selection.community.style}`}>
                  <Image src={selection.community.image} alt="" fill sizes="(max-width: 640px) 90vw, 520px" className="ecosystem-image" />
                </div>
                <p id="network-dialog-description" className="network-dialog-description">
                  {selection.community.description}
                </p>
                <section className="network-dialog-events" aria-labelledby="network-dialog-events-title">
                  <h3 id="network-dialog-events-title">Événements associés</h3>
                  <p>Les activités enregistrées sont consultables après connexion, selon les droits de votre compte.</p>
                </section>
                <Link href="/connexion" className="landing-cta">
                  Se connecter pour consulter les événements <UiIcon name="arrow-up-right" />
                </Link>
              </>
            ) : (
              <>
                <div className="network-dialog-image ecosystem-art--light">
                  <Image src="/ift.webp" alt="" fill sizes="(max-width: 640px) 90vw, 520px" className="ecosystem-image" />
                </div>
                <p id="network-dialog-description" className="network-dialog-description">{descriptionHote}</p>
                <Link href="/mentions-legales" className="landing-secondary">
                  Mentions légales et données <UiIcon name="arrow-up-right" />
                </Link>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
