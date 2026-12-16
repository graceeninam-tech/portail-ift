"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ajouterEvenement } from "../actions";
import type { EtatCreationEvenement } from "../actions";
import UiIcon from "../ui-icon";

type Communaute = { id: number; nom: string };

export default function EventForm({
  role,
  communautes,
  communityId,
  datesOccupees,
}: {
  role: "admin" | "responsable";
  communautes: Communaute[];
  communityId: number | null;
  datesOccupees: string[];
}) {
  const [state, formAction, pending] = useActionState<EtatCreationEvenement, FormData>(
    ajouterEvenement,
    {},
  );
  const [banniere, setBanniere] = useState("");
  const [date, setDate] = useState("");
  const [choixCommunaute, setChoixCommunaute] = useState(
    role === "responsable" && communityId !== null ? String(communityId) : "",
  );
  const communautesProposees = role === "admin"
    ? communautes
    : communautes.filter((communaute) => communaute.id === communityId);
  const avertissement = state.erreur === "conflit-date" || datesOccupees.includes(date);

  return (
    <form action={formAction}>
      <label className="event-field">
        Communauté concernée
        <select
          name="communauteId"
          aria-label="Communauté concernée"
          value={choixCommunaute}
          onChange={(event) => setChoixCommunaute(event.target.value)}
          required
        >
          <option value="">Choisir une communauté</option>
          {communautesProposees.map((communaute) => (
            <option key={communaute.id} value={communaute.id}>{communaute.nom}</option>
          ))}
          <option value="autre">Autre communauté (demande d&apos;inscription)</option>
        </select>
      </label>
      {choixCommunaute === "autre" && (
        <label className="event-field">
          Nom de la communauté à inscrire
          <input name="nomCommunaute" placeholder="Nom de la communauté" required maxLength={120} />
        </label>
      )}
      <label className="event-field">Titre de l’événement<input name="titre" placeholder="Ex. Rencontre mensuelle" required maxLength={180} /></label>
      <label className="event-field">Date<input name="date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <div className="event-time-fields">
        <label className="event-field">Heure de début<input name="heureDebut" type="time" required /></label>
        <label className="event-field">Heure de fin<input name="heureFin" type="time" required /></label>
      </div>
      <label className="event-field">Nombre maximum de participants attendus<input name="participantsMaximum" type="number" min="1" max="100000" required /></label>
      <label className="event-field">Participants présents<input name="participants" type="number" min="0" max="100000" defaultValue="0" /></label>
      <label className="event-field">Thème<input name="theme" placeholder="Ex. Intelligence artificielle" required maxLength={180} /></label>
      <label className="event-field">Affiche ou bannière (URL)<input name="banniere" type="url" placeholder="https://…" value={banniere} onChange={(event) => setBanniere(event.target.value)} maxLength={2048} /></label>
      {banniere && (
        <div className="event-preview">
          <Image src={banniere} alt="Aperçu de l’affiche de l’événement" width={960} height={540} unoptimized />
        </div>
      )}
      {role === "admin" && <label className="event-field">Notes internes (facultatif)<textarea name="compteRendu" placeholder="Informations de suivi, sans données personnelles" maxLength={2000} /></label>}
      {state.erreur === "invalide" && <p className="form-note form-note--error" role="alert">Vérifiez les champs : la date, les heures, le thème, le maximum ou l’URL de l’affiche sont invalides.</p>}
      {state.erreur === "atelier-notion-existe" && <p className="form-note form-note--error" role="alert">Un événement Atelier Notion est déjà enregistré. La fiche existante a été conservée.</p>}
      {state.erreur === "migration-requise" && <p className="form-note form-note--error" role="alert">Le schéma Neon doit être mis à jour avant d’enregistrer cet événement. L’administrateur peut appliquer la migration fournie.</p>}
      {state.erreur === "indisponible" && <p className="form-note form-note--error" role="alert">Neon n’a pas pu enregistrer l’événement. Vérifiez la connexion puis réessayez.</p>}
      {state.demandeEnAttente && <p className="form-note form-note--pending" role="status">Votre proposition pour cette nouvelle communauté est envoyée à l’Admin Institut. Elle sera publiée après validation.</p>}
      {avertissement && (
        <div className="date-conflict" role="alert">
          <strong>Un événement est déjà prévu à cette date.</strong>
          <p>Vérifiez le calendrier. Vous pouvez tout de même continuer et enregistrer celui-ci.</p>
          <label><input type="checkbox" name="confirmerConflit" value="oui" required /> Continuer quand même</label>
        </div>
      )}
      {state.succes && !state.demandeEnAttente && <p className="form-note form-note--success" role="status">Événement enregistré.</p>}
      <label className="featured-option">
        <input type="checkbox" name="aLaUne" />
        <span><strong>À la une</strong><small>Mettre ce rendez-vous en avant auprès du public.</small></span>
      </label>
      <button disabled={pending || communautesProposees.length === 0 && role === "responsable"}>
        {pending ? "Enregistrement…" : choixCommunaute === "autre" ? "Envoyer la demande" : "Ajouter l’événement"} <UiIcon name="plus" />
      </button>
    </form>
  );
}
