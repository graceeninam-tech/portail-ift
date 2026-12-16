import { Suspense } from "react";
import Cadre from "../cadre";
import UiIcon from "../ui-icon";
import PortalLoading from "../portal-loading";
import { traiterDemandeResponsable } from "../actions";
import { db, lireBase, utilisateur } from "@/lib/base";

type Props = { searchParams: Promise<{ erreur?: string }> };

export default function Responsables({ searchParams }: Props) {
  return (
    <Suspense fallback={<PortalLoading titre="Demandes responsables" currentPath="/responsables" />}>
      <ContenuResponsables searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenuResponsables({ searchParams }: Props) {
  const role = await utilisateur(true);
  const [{ erreur }, lecture] = await Promise.all([
    searchParams,
    lireBase(() =>
      db()`select r.id, r.nom, r.email, c.nom as communaute,
          to_char(r.cree_le, 'DD/MM/YYYY HH24:MI') as recue
        from comptes_responsables r
        join communautes c on c.id = r.communaute_id
        where r.statut = 'en_attente'
        order by r.cree_le asc`,
    ),
  ]);
  const demandes = lecture.ok
    ? lecture.donnees.map((demande) => ({
        id: Number(demande.id),
        nom: typeof demande.nom === "string" && demande.nom.trim() ? demande.nom.trim() : "Responsable sans nom",
        email: typeof demande.email === "string" && demande.email.trim() ? demande.email.trim() : "Adresse non renseignée",
        communaute: typeof demande.communaute === "string" && demande.communaute.trim()
          ? demande.communaute.trim()
          : "Communauté inconnue",
        recue: typeof demande.recue === "string" && demande.recue.trim() ? demande.recue.trim() : "date non renseignée",
      }))
    : [];

  return (
    <Cadre role={role} titre="Demandes responsables" currentPath="/responsables">
      <div className="page-content page-content--wide">
        <section className="glass-panel">
          <h2>À valider <span className="info-badge">{demandes.length} demandes</span></h2>
          {!lecture.ok && (
            <p className="form-note form-note--error" role="alert">
              {lecture.erreur === "schema"
                ? "La table des responsables est absente ou incomplète. Appliquez docs/migrations/2026-responsables-evenements.sql dans Neon pour utiliser les demandes d’inscription."
                : "Les demandes n’ont pas pu être lues depuis Neon. Réessayez plus tard ; aucune décision n’a été modifiée."}
            </p>
          )}
          {erreur === "indisponible"
            ? <p className="form-note form-note--error" role="alert">Neon n’a pas pu traiter la demande. Aucune décision n’a été confirmée ; réessayez.</p>
            : erreur && <p className="form-note form-note--error" role="alert">Cette demande a déjà été traitée ou n’est plus disponible. Actualisez la page.</p>}
          {lecture.ok && demandes.length ? (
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
          ) : lecture.ok ? (
            <p className="form-note">Aucune demande en attente.</p>
          ) : null}
        </section>
      </div>
    </Cadre>
  );
}
