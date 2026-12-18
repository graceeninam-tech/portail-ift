"use client";

import { useState } from "react";
import type { NotionDatabaseCheck } from "@/lib/notion";

type ResultatSynchro =
  | { configured: false }
  | {
      configured: true;
      success: boolean;
      databases: NotionDatabaseCheck[];
    };

type EtatSynchro = {
  resultat?: ResultatSynchro;
  erreur?: string;
  chargement: boolean;
};

function estResultatSynchro(value: unknown): value is ResultatSynchro {
  if (typeof value !== "object" || value === null || !("configured" in value)) {
    return false;
  }
  if (value.configured === false) return true;
  return (
    value.configured === true &&
    "success" in value &&
    typeof value.success === "boolean" &&
    "databases" in value &&
    Array.isArray(value.databases) &&
    value.databases.every(
      (database) =>
        typeof database === "object" &&
        database !== null &&
        "name" in database &&
        typeof database.name === "string" &&
        "accessible" in database &&
        typeof database.accessible === "boolean",
    )
  );
}

export default function NotionSyncButton() {
  const [etat, setEtat] = useState<EtatSynchro>({ chargement: false });

  async function verifier() {
    setEtat({ chargement: true });
    try {
      const response = await fetch("/api/notion/sync", { method: "POST" });
      const body: unknown = await response.json();
      if (!estResultatSynchro(body)) {
        const erreur =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "Réponse inattendue du serveur.";
        throw new Error(erreur);
      }
      setEtat({ chargement: false, resultat: body });
    } catch (erreur) {
      setEtat({
        chargement: false,
        erreur:
          erreur instanceof Error
            ? erreur.message
            : "La vérification Notion a échoué.",
      });
    }
  }

  const resultat = etat.resultat;
  const message = etat.erreur
    ? etat.erreur
    : resultat?.configured === false
      ? "Notion n’est pas configuré sur cet environnement."
      : resultat?.configured
        ? resultat.success
          ? `Accès vérifié : ${resultat.databases.map((database) => database.name).join(", ")}.`
          : `Bases inaccessibles : ${resultat.databases
              .filter((database) => !database.accessible)
              .map((database) => database.name)
              .join(", ")}.`
        : "";

  return (
    <div className="notion-sync">
      <span className="info-badge notion-badge">Notion</span>
      <button
        type="button"
        className="dashboard-link notion-sync-button"
        onClick={verifier}
        disabled={etat.chargement}
        aria-busy={etat.chargement}
      >
        {etat.chargement ? "Vérification…" : "Vérifier la connexion"}
      </button>
      {message && (
        <p
          className={`form-note${etat.erreur || (resultat?.configured && !resultat.success) ? " form-note--error" : ""}`}
          role="status"
        >
          {message}
        </p>
      )}
    </div>
  );
}
