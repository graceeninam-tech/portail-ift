import { Suspense } from "react";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
import { ajouterEvenement } from "../actions";
import { db, utilisateur } from "@/lib/base";

type Props = { searchParams: Promise<{ erreur?: string }> };

export default function Evenements({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-4">Chargement des événements…</p>}>
      <ContenuEvenements searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenuEvenements({ searchParams }: Props) {
  const { erreur } = await searchParams;
  const role = await utilisateur();
  const seul = role === "admin" ? 0 : 1;
  const communautes = await db()`select id, nom from communautes order by id`;
  const liste = await db()`select e.id, e.titre, e.participants, e.compte_rendu, c.nom, to_char(e.date_evenement, 'DD/MM/YYYY') as jour
    from evenements e join communautes c on c.id = e.communaute_id
    where ${seul} = 0 or c.id = ${seul} order by e.date_evenement desc`;
  return (
    <Cadre role={role} titre="Événements" currentPath="/evenements">
      <div className="page-content">
        <section className="page-form">
          <h2>Enregistrer une activité</h2>
          {erreur === "atelier-notion-existe" && (
            <p className="form-note form-note--error">L’événement Atelier Notion est déjà enregistré. La fiche existante a été conservée.</p>
          )}
          <form action={ajouterEvenement}>
            {role === "admin" && <select name="communaute">{communautes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>}
            <input name="titre" placeholder="Titre" required />
            <input name="date" type="date" required />
            <input name="participants" type="number" min="0" placeholder="Nombre de participants" />
            <textarea name="compte_rendu" placeholder="Lieu et compte rendu" />
            <p className="form-note">Ajoute le lieu et les informations utiles, sans données personnelles sur les participants.</p>
            <button>Ajouter l’événement <UiIcon name="plus" /></button>
          </form>
        </section>
        <section className="glass-panel">
          <h2>Les rendez-vous <span className="info-badge">{liste.length} événements</span></h2>
          <ul className="record-list">
            {liste.map((e) => (
              <li className="record-card record-card--image" key={e.id}>
                <CommunityImage name={e.nom} context={e.titre} />
                <div className="record-card-copy">
                  <strong>{e.titre}</strong>
                  <div className="record-meta">{e.jour} · {e.nom} · {e.participants} participants</div>
                  {e.compte_rendu && <p className="event-notes">{e.compte_rendu}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Cadre>
  );
}
