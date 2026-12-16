import { Suspense } from "react";
import Cadre from "../cadre";
import UiIcon from "../ui-icon";
import PortalLoading from "../portal-loading";
import { traiterDemandeCommunaute, traiterDemandeResponsable } from "../actions";
import { db, lireBase, utilisateur } from "@/lib/base";

type Props = { searchParams: Promise<{ erreur?: string; demande?: string }> };

export default function Responsables({ searchParams }: Props) {
  return (
    <Suspense fallback={<PortalLoading titre="Demandes responsables" currentPath="/responsables" />}>
      <ContenuResponsables searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenuResponsables({ searchParams }: Props) {
  const role = await utilisateur(true);
  const [{ erreur, demande: resultatDemande }, lecture, lectureCommunautes] = await Promise.all([
    searchParams,
    lireBase(() =>
      db()`select r.id, r.nom, r.email, c.nom as communaute,
          to_char(r.cree_le, 'DD/MM/YYYY HH24:MI') as recue
        from comptes_responsables r
        join communautes c on c.id = r.communaute_id
        where r.statut = 'en_attente'
        order by r.cree_le asc`,
    ),
    lireBase(() =>
      db()`select id, type, nom_communaute, nom_demandeur, email_demandeur,
          titre_evenement, theme,
          to_char(date_evenement, 'DD/MM/YYYY') as jour,
          to_char(heure_debut, 'HH24:MI') as debut,
          to_char(heure_fin, 'HH24:MI') as fin
        from demandes_communautes
        where statut = 'en_attente'
        order by cree_le asc`,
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
  const demandesCommunautes = lectureCommunautes.ok
    ? lectureCommunautes.donnees.map((item) => ({
      id: Number(item.id),
      type: item.type === "evenement" ? "evenement" as const : "responsable" as const,
      communaute: typeof item.nom_communaute === "string" && item.nom_communaute.trim()
        ? item.nom_communaute.trim()
        : "Communauté sans nom",
      nom: typeof item.nom_demandeur === "string" && item.nom_demandeur.trim()
        ? item.nom_demandeur.trim()
        : "Demandeur",
      email: typeof item.email_demandeur === "string" ? item.email_demandeur : "",
      titre: typeof item.titre_evenement === "string" && item.titre_evenement.trim()
        ? item.titre_evenement.trim()
        : "",
      theme: typeof item.theme === "string" ? item.theme : "",
      jour: typeof item.jour === "string" ? item.jour : "Date à confirmer",
      debut: typeof item.debut === "string" ? item.debut : "",
      fin: typeof item.fin === "string" ? item.fin : "",
    }))
    : [];
  const totalDemandes = demandes.length + demandesCommunautes.length;
  const compteurDisponible = lecture.ok && lectureCommunautes.ok;

  return (
    <Cadre role={role} titre="Demandes responsables" currentPath="/responsables">
      <div className="page-content page-content--wide">
      {compteurDisponible && (
        <div className="admin-pending-summary" role="status">
          <span className="admin-pending-count">{totalDemandes}</span>
          <div>
            <strong>{totalDemandes === 1 ? "Demande à traiter" : "Demandes à traiter"}</strong>
            <p>Inscriptions responsables, nouvelles communautés et événements proposés.</p>
          </div>
        </div>
      )}
        <section className="glass-panel">
          <h2>Inscriptions responsables <span className="info-badge">{demandes.length} demandes</span></h2>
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
        <section className="glass-panel">
          <h2>Nouvelles communautés et événements proposés <span className="info-badge">{demandesCommunautes.length} demandes</span></h2>
          {!lectureCommunautes.ok && (
            <p className="form-note form-note--error" role="alert">
              {lectureCommunautes.erreur === "schema"
                ? "La table des demandes de communautés est absente. Appliquez docs/migrations/2026-communautes-evenements-publics.sql."
                : "Les nouvelles demandes n’ont pas pu être lues depuis Neon. Aucune décision n’a été modifiée."}
            </p>
          )}
          {resultatDemande === "indisponible"
            ? <p className="form-note form-note--error" role="alert">La demande n’a pas pu être traitée. Aucune validation n’a été confirmée ; vérifiez Neon et réessayez.</p>
            : resultatDemande === "email-existe"
              ? <p className="form-note form-note--error" role="alert">Un compte responsable utilise déjà cette adresse e-mail. La demande est toujours en attente.</p>
              : resultatDemande === "atelier-notion-existe"
                ? <p className="form-note form-note--error" role="alert">Un événement Atelier Notion existe déjà. Cette demande est restée en attente.</p>
                : resultatDemande === "approuvee"
                  ? <p className="form-note form-note--success" role="status">La demande a été approuvée.</p>
                  : resultatDemande === "refusee"
                    ? <p className="form-note form-note--pending" role="status">La demande a été refusée.</p>
                    : resultatDemande
                      ? <p className="form-note form-note--error" role="alert">Cette demande a déjà été traitée ou n’est plus disponible.</p>
                      : null}
          {lectureCommunautes.ok && demandesCommunautes.length ? (
            <ul className="record-list">
              {demandesCommunautes.map((item) => (
                <li className="record-card" key={item.id}>
                  <span className="info-badge">{item.type === "evenement" ? "Proposition d’événement" : "Inscription responsable"}</span>
                  <strong className="community-request-name">{item.communaute}</strong>
                  {item.type === "evenement" ? (
                    <div className="record-meta">
                      {item.titre} · {item.jour}{item.debut ? ` · ${item.debut}${item.fin ? `–${item.fin}` : ""}` : ""}
                      {item.theme && ` · ${item.theme}`}
                    </div>
                  ) : (
                    <div className="record-meta">{item.nom} · {item.email}</div>
                  )}
                  <div className="approval-actions">
                    <form action={traiterDemandeCommunaute}>
                      <input type="hidden" name="demandeId" value={item.id} />
                      <input type="hidden" name="decision" value="approuve" />
                      <button className="primary-button">Approuver <UiIcon name="arrow-up-right" /></button>
                    </form>
                    <form action={traiterDemandeCommunaute}>
                      <input type="hidden" name="demandeId" value={item.id} />
                      <input type="hidden" name="decision" value="refuse" />
                      <button className="approval-reject">Refuser</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          ) : lectureCommunautes.ok ? (
            <p className="form-note">Aucune nouvelle demande en attente.</p>
          ) : null}
        </section>
      </div>
    </Cadre>
  );
}
