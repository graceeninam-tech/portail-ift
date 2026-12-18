import { sessionUtilisateur } from "@/lib/base";
import { verifierNotion } from "@/lib/notion";

export async function POST() {
  const session = await sessionUtilisateur();
  if (!session) {
    return Response.json({ error: "Authentification requise." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return Response.json({ error: "Accès réservé à l’Admin Institut." }, { status: 403 });
  }

  const resultat = await verifierNotion();
  if (!resultat.configured || resultat.success) {
    return Response.json(resultat);
  }
  return Response.json(resultat, { status: 502 });
}
