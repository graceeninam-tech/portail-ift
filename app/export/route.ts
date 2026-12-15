import { db, utilisateur, journaliser } from "@/lib/base";

export async function GET() {
  const role = await utilisateur(true);
  const liste = await db()`select c.nom, e.titre, to_char(e.date_evenement, 'YYYY-MM-DD') as jour, e.participants
    from evenements e join communautes c on c.id = e.communaute_id order by jour`;
  // L'apostrophe empêche un tableur d'exécuter une formule
  const champ = (v: unknown) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const lignes = ["Communauté;Événement;Date;Participants", ...liste.map((l) => [l.nom, l.titre, l.jour, l.participants].map(champ).join(";"))];
  await journaliser(role, "Export CSV");
  return new Response("\uFEFF" + lignes.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=bilan.csv" },
  });
}
