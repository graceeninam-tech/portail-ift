import { Suspense } from "react";
import Cadre from "../cadre";
import { db, utilisateur } from "@/lib/base";

export default function Journal() {
  return (
    <Suspense fallback={<p className="p-4">Chargement du journal…</p>}>
      <ContenuJournal />
    </Suspense>
  );
}

async function ContenuJournal() {
  const role = await utilisateur(true);
  const liste = await db()`select id, utilisateur, action, to_char(date_action, 'DD/MM/YYYY HH24:MI') as quand from journal order by id desc limit 100`;
  return (
    <Cadre role={role} titre="Journal des actions" currentPath="/journal">
      <div className="page-content page-content--wide">
        <section className="glass-panel">
        <h2>Activité récente <span className="info-badge">100 dernières actions max.</span></h2>
        <ul className="record-list">
          {liste.map((j) => (
            <li className="record-card" key={j.id}>
              <strong>{j.action}</strong>
              <div className="record-meta">{j.quand} · {j.utilisateur}</div>
            </li>
          ))}
        </ul>
        </section>
      </div>
    </Cadre>
  );
}
