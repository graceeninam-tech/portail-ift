import { Suspense } from "react";
import Cadre from "../cadre";
import { db, utilisateur } from "@/lib/base";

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
    <Cadre role={role} titre="Tableau de bord">
      <div className="grid grid-cols-3 gap-2">
        {cartes.map(([nom, n]) => (
          <div key={String(nom)} className="border rounded-lg p-3">
            <p className="text-3xl font-bold text-blue-700">{String(n)}</p>
            <p className="text-sm">{String(nom)}</p>
          </div>
        ))}
      </div>
      {role === "admin" && (
        <p className="flex flex-wrap gap-4 mt-4 text-blue-700">
          <a href="/tableau?bilan=1">Générer le bilan avec l’IA</a>
          <a href="/export">Exporter en CSV</a>
        </p>
      )}
      {resume && <div className="border rounded-lg p-3 mt-4 whitespace-pre-wrap">{resume}<p className="text-sm text-slate-500 mt-2">Texte généré par IA, à relire.</p></div>}
    </Cadre>
  );
}
