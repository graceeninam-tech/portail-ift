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
    <Cadre role={role} titre="Journal des actions">
      <ul>{liste.map((j) => <li key={j.id}>{j.quand} · {j.utilisateur} · {j.action}</li>)}</ul>
    </Cadre>
  );
}
