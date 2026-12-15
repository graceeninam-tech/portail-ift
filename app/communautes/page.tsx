import { Suspense } from "react";
import Cadre from "../cadre";
import { ajouterCommunaute } from "../actions";
import { db, utilisateur } from "@/lib/base";

export default function Communautes() {
  return (
    <Suspense fallback={<p className="p-4">Chargement des communautés…</p>}>
      <ContenuCommunautes />
    </Suspense>
  );
}

async function ContenuCommunautes() {
  const role = await utilisateur(true);
  const liste = await db()`select * from communautes order by id`;
  return (
    <Cadre role={role} titre="Communautés">
      <form action={ajouterCommunaute}>
        <input name="nom" placeholder="Nom de la communauté" required />
        <input name="domaine" placeholder="Domaine" />
        <input name="referent_nom" placeholder="Nom du référent" />
        <input name="referent_email" type="email" placeholder="Email du référent" />
        <label><input type="checkbox" name="consentement" required /> Le référent consent à l’enregistrement de ses données</label>
        <button>Ajouter</button>
      </form>
      <ul>{liste.map((c) => <li key={c.id}><b>{c.nom}</b> · {c.domaine} · {c.referent_nom} {c.referent_email}</li>)}</ul>
    </Cadre>
  );
}
