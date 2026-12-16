import { Suspense } from "react";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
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
    <Cadre role={role} titre="Communautés" currentPath="/communautes">
      <div className="page-content">
        <section className="page-form">
          <h2>Nouvelle communauté</h2>
          <form action={ajouterCommunaute}>
            <input name="nom" placeholder="Nom de la communauté" required />
            <input name="domaine" placeholder="Domaine" />
            <input name="referent_nom" placeholder="Nom du référent" />
            <input name="referent_email" type="email" placeholder="Email du référent" />
            <label><input type="checkbox" name="consentement" required /> Le référent consent à l’enregistrement de ses données</label>
            <button>Ajouter la communauté <UiIcon name="plus" /></button>
          </form>
        </section>
        <section className="glass-panel">
          <h2>Les communautés <span className="info-badge">{liste.length} au rendez-vous</span></h2>
          <ul className="record-list">
            {liste.map((c) => (
              <li className="record-card record-card--image" key={c.id}>
                <CommunityImage name={c.nom} context={c.domaine ?? ""} />
                <div className="record-card-copy">
                  <strong>{c.nom}</strong>
                  <p>{c.domaine || "Communauté tech"}{c.referent_nom ? ` · ${c.referent_nom}` : ""}</p>
                  {c.referent_email && <div className="record-meta">{c.referent_email}</div>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Cadre>
  );
}
