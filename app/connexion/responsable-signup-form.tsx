"use client";

import { useState } from "react";
import { inscrireResponsable } from "../actions";

type Communaute = { id: number; nom: string };

export default function ResponsableSignupForm({
  communautes,
}: {
  communautes: Communaute[];
}) {
  const [choixCommunaute, setChoixCommunaute] = useState("");

  return (
    <form action={inscrireResponsable}>
      <input name="nom" placeholder="Nom complet" autoComplete="name" required maxLength={100} />
      <input name="email" type="email" placeholder="Adresse e-mail" autoComplete="email" required maxLength={254} />
      <label className="event-field">
        Votre communauté
        <select
          name="communauteId"
          value={choixCommunaute}
          onChange={(event) => setChoixCommunaute(event.target.value)}
          required
        >
          <option value="">Choisir une communauté</option>
          {communautes.map((communaute) => (
            <option key={communaute.id} value={communaute.id}>{communaute.nom}</option>
          ))}
          <option value="autre">Autre communauté (demande d&apos;inscription)</option>
        </select>
      </label>
      {choixCommunaute === "autre" && (
        <input
          name="nomCommunaute"
          placeholder="Nom de la communauté à inscrire"
          aria-label="Nom de la communauté à inscrire"
          required
          maxLength={120}
        />
      )}
      <input name="motDePasse" type="password" placeholder="Mot de passe (12 caractères minimum)" autoComplete="new-password" minLength={12} required />
      <input name="confirmation" type="password" placeholder="Confirmer le mot de passe" autoComplete="new-password" minLength={12} required />
      <button>Envoyer ma demande</button>
    </form>
  );
}
