import { Suspense } from "react";
import Cadre from "../cadre";
import { db, utilisateur } from "@/lib/base";
import UiIcon from "../ui-icon";

async function bilanIA(chiffres: string) {
  const cle = process.env.GEMINI_API_KEY;
  if (!cle) return "Clé IA non configurée.";
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": cle },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Rédige en français, sans rien inventer, un court bilan d'activité à partir de ces chiffres : " + chiffres }] }] }),
    });
    const d = await r.json();
    return String(d.candidates?.[0]?.content?.parts?.[0]?.text ?? "Bilan indisponible pour le moment.");
  } catch {
    return "Bilan indisponible pour le moment.";
  }
}

type Props = { searchParams: Promise<{ bilan?: string }> };

export default function Tableau({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-4">Chargement du tableau de bord…</p>}>
      <ContenuTableau searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenuTableau({ searchParams }: Props) {
  const role = await utilisateur();
  const [s] = await db()`select (select count(*) from communautes) as c, count(*) as e, coalesce(sum(participants), 0) as p from evenements`;
  const { bilan } = await searchParams;
  // Seuls des totaux sont envoyés à l'IA : aucune donnée personnelle
  const resume = bilan && role === "admin" ? await bilanIA(`${s.c} communautés, ${s.e} événements, ${s.p} participations`) : "";
  const cartes = [["Communautés", s.c], ["Événements", s.e], ["Participations", s.p]];
  return (
    <Cadre role={role} titre="Tableau de bord" currentPath="/tableau">
      <div className="page-content page-content--wide">
        <section className="glass-panel">
          <h2>Vue d’ensemble <span className="info-badge">Ensemble, ça compte</span></h2>
          <div className="metrics-grid">
            {cartes.map(([nom, n], index) => (
              <article className="metric-card" key={String(nom)}>
                <p className="eyebrow">0{index + 1} / INDICATEUR</p>
                <p className="metric-value">{String(n)}</p>
                <p className="metric-label">{String(nom)}</p>
              </article>
            ))}
          </div>
          {role === "admin" && (
            <div className="dashboard-actions">
              <a href="/tableau?bilan=1" className="dashboard-link">Générer le bilan avec l’IA <UiIcon name="arrow-up-right" /></a>
              <a href="/export" className="dashboard-link">Exporter en CSV <UiIcon name="arrow-down" /></a>
            </div>
          )}
        </section>
        {resume && (
          <section className="ai-summary">
            <span className="eyebrow">Bilan assisté</span>
            <div>{resume}</div>
            <small>Texte généré par IA, à relire.</small>
          </section>
        )}
      </div>
    </Cadre>
  );
}
