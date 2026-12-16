import { Suspense } from "react";
import Cadre from "../cadre";
import UiIcon from "../ui-icon";
import { ajouterConvention } from "../actions";
import { db, utilisateur } from "@/lib/base";

export default function Conventions() {
  return (
    <Suspense fallback={<p className="p-4">Chargement des conventions…</p>}>
      <ContenuConventions />
    </Suspense>
  );
}

async function ContenuConventions() {
  const role = await utilisateur(true);
  const communautes = await db()`select id, nom from communautes order by id`;
  const liste = await db()`select v.id, v.objet, c.nom, to_char(v.date_echeance, 'DD/MM/YYYY') as fin, (v.date_echeance - current_date) as reste
    from conventions v join communautes c on c.id = v.communaute_id order by v.date_echeance`;
  return (
    <Cadre role={role} titre="Conventions" currentPath="/conventions">
      <div className="page-content">
        <section className="page-form">
          <h2>Nouvelle convention</h2>
          <form action={ajouterConvention}>
            <select name="communaute">{communautes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>
            <input name="objet" placeholder="Objet de la convention" required />
            <label>Signature <input name="signature" type="date" required /></label>
            <label>Échéance <input name="echeance" type="date" required /></label>
            <button>Enregistrer <UiIcon name="plus" /></button>
          </form>
        </section>
        <section className="glass-panel">
          <h2>Suivi des échéances <span className="info-badge">{liste.length} conventions</span></h2>
          <ul className="record-list">
            {liste.map((v) => (
              <li className="record-card" key={v.id}>
                <div className="convention-heading">
                  <strong>{v.objet}</strong>
                  {v.reste < 0
                    ? <span className="status-badge status-badge--expired">Expirée</span>
                    : v.reste <= 60
                      ? <span className="status-badge status-badge--soon">Expire dans {v.reste} jours</span>
                      : <span className="status-badge status-badge--active">En cours</span>}
                </div>
                <div className="record-meta">{v.nom} · échéance {v.fin}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Cadre>
  );
}
