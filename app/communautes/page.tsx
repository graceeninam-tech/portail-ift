import { Suspense } from "react";
import Cadre from "../cadre";
import CommunityImage from "../community-image";
import UiIcon from "../ui-icon";
import { ajouterCommunaute } from "../actions";
import { db, lireBase, utilisateurOptionnel } from "@/lib/base";
import { communautesInitiales } from "@/lib/communautes-initiales";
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
  const lecture = await lireBase(() =>
    role === "admin"
      ? db()`select id, nom, domaine, referent_nom, referent_email from communautes order by id`
      : db()`select id, nom, domaine from communautes order by id`,
  );
  const lignesBase = lecture.ok
    ? lecture.donnees
        .map((communaute) => ({
          id: Number(communaute.id),
          nom: typeof communaute.nom === "string" && communaute.nom.trim()
            ? communaute.nom.trim()
            : `Communauté ${communaute.id}`,
          domaine: typeof communaute.domaine === "string" && communaute.domaine.trim()
            ? communaute.domaine.trim()
            : "Communauté tech",
          referent_nom: typeof communaute.referent_nom === "string" ? communaute.referent_nom : "",
          referent_email: typeof communaute.referent_email === "string" ? communaute.referent_email : "",
          initiale: false,
        }))
        .filter((communaute) => Number.isSafeInteger(communaute.id) && communaute.id > 0)
    : [];
  const idsBase = new Set(lignesBase.map((communaute) => communaute.id));
  const lignesInitiales = communautesInitiales
    .filter((communaute) => !idsBase.has(communaute.id))
    .map((communaute) => ({
      ...communaute,
      referent_nom: "",
      referent_email: "",
      initiale: true,
    }));
  const liste = [...lignesBase, ...lignesInitiales].sort((a, b) => a.id - b.id);
  const afficheRepli = !lecture.ok || lignesInitiales.length > 0;
  return (
    <Cadre role={role ?? undefined} titre="Communautés" currentPath="/communautes">
      <div className="page-content">
        {afficheRepli && (
          <p className="form-note form-note--error" role="status">
            {lecture.ok
              ? "Certaines fiches sont absentes de Neon. Les données initiales sont affichées pour la consultation."
              : lecture.erreur === "schema"
                ? "Le schéma des communautés n’est pas disponible. Les fiches initiales sont affichées en lecture seule."
                : "Neon est momentanément indisponible. Les fiches initiales sont affichées en lecture seule."}
          </p>
        )}
        {role === "admin" && lecture.ok && <section className="page-form">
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
                  {role === "admin" && !c.initiale && c.referent_nom && <div className="record-meta">{c.referent_nom} · {c.referent_email}</div>}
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
