import { Suspense } from "react";
import Cadre from "../cadre";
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
    <Cadre role={role} titre="Conventions">
      <form action={ajouterConvention}>
        <select name="communaute">{communautes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>
        <input name="objet" placeholder="Objet de la convention" required />
        <label>Signature <input name="signature" type="date" required /></label>
        <label>Échéance <input name="echeance" type="date" required /></label>
        <button>Ajouter</button>
      </form>
      <ul>{liste.map((v) => (
        <li key={v.id}><b>{v.objet}</b> · {v.nom} · échéance {v.fin}{" "}
          {v.reste < 0 ? <span className="text-red-700">Expirée</span> : v.reste <= 60 ? <span className="text-orange-700">Expire dans {v.reste} jours</span> : <span className="text-green-700">En cours</span>}
        </li>
      ))}</ul>
    </Cadre>
  );
}
