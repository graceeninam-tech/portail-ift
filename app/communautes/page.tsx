import { Suspense } from "react";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
import { ajouterCommunaute } from "../actions";
import { db, utilisateurOptionnel } from "@/lib/base";
import Link from "next/link";

export default function Communautes() {
  return (
    <Suspense fallback={<p className="p-4">Chargement des communautés…</p>}>
      <ContenuCommunautes />
    </Suspense>
  );
}

async function ContenuCommunautes() {
  const role = await utilisateurOptionnel();
  const liste = role === "admin"
    ? await db()`select id, nom, domaine, referent_nom, referent_email from communautes order by id`
    : await db()`select id, nom, domaine from communautes order by id`;
  return (
    <Cadre role={role ?? undefined} titre="Communautés" currentPath="/communautes">
      <div className="page-content">
        {role === "admin" && <section className="page-form">
          <h2>Nouvelle communauté</h2>
          <form action={ajouterCommunaute}>
            <input name="nom" placeholder="Nom de la communauté" required maxLength={120} />
            <input name="domaine" placeholder="Domaine" maxLength={180} />
            <input name="referent_nom" placeholder="Nom du référent" maxLength={120} />
            <input name="referent_email" type="email" placeholder="Email du référent" maxLength={254} />
            <label><input type="checkbox" name="consentement" required /> Le référent consent à l’enregistrement de ses données</label>
            <button>Ajouter la communauté <UiIcon name="plus" /></button>
          </form>
        </section>}
        <section className="glass-panel">
          <h2>Les communautés <span className="info-badge">{liste.length} au rendez-vous</span></h2>
          <ul className="record-list">
            {liste.map((c) => (
              <li className="record-card record-card--image" key={c.id}>
                <CommunityImage name={c.nom} context={c.domaine ?? ""} />
                <div className="record-card-copy">
                  <strong>{c.nom}</strong>
                  <p>{c.domaine || "Communauté tech"}</p>
                  {role === "admin" && c.referent_nom && <div className="record-meta">{c.referent_nom} · {c.referent_email}</div>}
                  <Link className="dashboard-link community-detail-link" href={`/communautes/${c.id}`}>
                    Voir les détails et événements <UiIcon name="arrow-up-right" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {!role && <p className="form-note">Explorez les communautés et leurs événements sans créer de compte.</p>}
      </div>
    </Cadre>
  );
}
