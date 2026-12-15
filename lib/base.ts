import { neon } from "@neondatabase/serverless";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const db = () => neon(process.env.DATABASE_URL!);
export type Role = "admin" | "responsable";

function estRole(role: string): role is Role {
  return role === "admin" || role === "responsable";
}

export function signer(valeur: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET manquant");
  return createHmac("sha256", secret).update(valeur).digest("hex");
}

export async function utilisateur(adminSeul = false) {
  const jeton = (await cookies()).get("session")?.value ?? "";
  const [role = "", fin = "", sceau = ""] = jeton.split(".");
  if (!estRole(role) || !/^\d+$/.test(fin) || !Number.isSafeInteger(Number(fin)) || Number(fin) <= Date.now() || !sceau) redirect("/connexion");
  const attendu = Buffer.from(signer(role + "." + fin));
  const recu = Buffer.from(sceau ?? "");
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu) || Number(fin) < Date.now()) redirect("/connexion");
  if (adminSeul && role !== "admin") redirect("/tableau");
  return role;
}

export async function journaliser(qui: string, action: string) {
  await db()`insert into journal (utilisateur, action) values (${qui}, ${action})`;
}
