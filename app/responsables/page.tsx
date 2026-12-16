import { Suspense } from "react";
import Cadre from "../cadre";
import UiIcon from "../ui-icon";
import { traiterDemandeResponsable } from "../actions";
import { db, utilisateur } from "@/lib/base";

type Props = { searchParams: Promise<{ erreur?: string }> };

export default function Responsables({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-4">Chargement des demandes…</p>}>
      <ContenuResponsables searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenuResponsables({ searchParams }: Props) {
  const role = await utilisateur(true);
  const { erreur } = await searchParams;
  const demandes = await db()`select r.id, r.nom, r.email, c.nom as communaute,
      to_char(r.cree_le, 'DD/MM/YYYY HH24:MI') as recue
    from comptes_responsables r
    join communautes c on c.id = r.communaute_id
    where r.statut = 'en_attente'
    order by r.cree_le asc`;

  return (
    <Cadre role={role} titre="Demandes responsables" currentPath="/responsables">
      <div className="page-content page-content--wide">
        <section className="glass-panel">
          <h2>À valider <span className="info-badge">{demandes.length} demandes</span></h2>
          {erreur && <p className="form-note form-note--error" role="alert">Cette demande a déjà été traitée ou n’est plus disponible. Actualisez la page.</p>}
          {demandes.length ? (
            <ul className="record-list">
              {demandes.map((demande) => (
                <li className="record-card" key={demande.id}>
                  <strong>{demande.nom}</strong>
                  <div className="record-meta">{demande.email} · {demande.communaute} · reçue le {demande.recue}</div>
                  <div className="approval-actions">
                    <form action={traiterDemandeResponsable}>
                      <input type="hidden" name="compteId" value={demande.id} />
                      <input type="hidden" name="decision" value="approuve" />
                      <button className="primary-button">Approuver <UiIcon name="arrow-up-right" /></button>
                    </form>
                    <form action={traiterDemandeResponsable}>
                      <input type="hidden" name="compteId" value={demande.id} />
                      <input type="hidden" name="decision" value="refuse" />
                      <button className="approval-reject">Refuser</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="form-note">Aucune demande en attente.</p>
          )}
        </section>
      </div>
    </Cadre>
  );
}
