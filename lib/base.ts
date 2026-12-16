import { neon } from "@neondatabase/serverless";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const db = () => neon(process.env.DATABASE_URL!);
export type Role = "admin" | "responsable";

export type Session = {
  role: Role;
  communityId: number | null;
  accountId: number | null;
};

export type ErreurLectureBase = "schema" | "indisponible";

export type ResultatLectureBase<T> =
  | { ok: true; donnees: T }
  | { ok: false; erreur: ErreurLectureBase };

function codeErreurBase(erreur: unknown) {
  if (
    typeof erreur === "object" &&
    erreur !== null &&
    "code" in erreur &&
    typeof erreur.code === "string"
  ) {
    return erreur.code;
  }
  return "inconnu";
}

export async function lireBase<T>(
  requete: () => Promise<T>,
): Promise<ResultatLectureBase<T>> {
  try {
    return { ok: true, donnees: await requete() };
  } catch (erreur) {
    const code = codeErreurBase(erreur);
    const categorie =
      code === "42P01" || code === "42703" || code === "3F000"
        ? "schema"
        : "indisponible";
    console.error("Échec de lecture Neon", { code, categorie });
    return { ok: false, erreur: categorie };
  }
}

function estRole(role: string): role is Role {
  return role === "admin" || role === "responsable";
}

export function signer(valeur: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET manquant");
  return createHmac("sha256", secret).update(valeur).digest("hex");
}

function signatureValide(valeur: string, sceau: string) {
  const attendu = Buffer.from(signer(valeur), "hex");
  const recu = Buffer.from(sceau, "hex");
  return recu.length === attendu.length && timingSafeEqual(recu, attendu);
}

export function signerSessionResponsable(accountId: number, communityId: number) {
  const expiration = Date.now() + 8 * 3600 * 1000;
  const valeur = `v2.responsable.${accountId}.${communityId}.${expiration}`;
  return `${valeur}.${signer(valeur)}`;
}

export async function sessionUtilisateur(): Promise<Session | null> {
  const jeton = (await cookies()).get("session")?.value ?? "";
  const parts = jeton.split(".");

  if (parts.length === 3) {
    const [role, expiration, sceau] = parts;
    if (
      !estRole(role) ||
      !/^\d+$/.test(expiration) ||
      !Number.isSafeInteger(Number(expiration)) ||
      Number(expiration) <= Date.now() ||
      !signatureValide(`${role}.${expiration}`, sceau)
    ) {
      return null;
    }

    return {
      role,
      communityId: role === "responsable" ? 1 : null,
      accountId: null,
    };
  }

  if (parts.length !== 6 || parts[0] !== "v2" || parts[1] !== "responsable") return null;
  const [, role, accountIdText, communityIdText, expiration, sceau] = parts;
  const accountId = Number(accountIdText);
  const communityId = Number(communityIdText);
  if (
    !estRole(role) ||
    !/^\d+$/.test(accountIdText) ||
    !Number.isSafeInteger(accountId) ||
    accountId <= 0 ||
    !/^\d+$/.test(communityIdText) ||
    !Number.isSafeInteger(communityId) ||
    communityId <= 0 ||
    !/^\d+$/.test(expiration) ||
    !Number.isSafeInteger(Number(expiration)) ||
    Number(expiration) <= Date.now() ||
    !signatureValide(parts.slice(0, 5).join("."), sceau)
  ) {
    return null;
  }

  const resultat = await lireBase(() => db()`select id from comptes_responsables
    where id = ${accountId} and communaute_id = ${communityId} and statut = 'approuve' limit 1`);
  if (!resultat.ok || !resultat.donnees.length) return null;

  return { role, communityId, accountId };
}

export async function utilisateurOptionnel() {
  return (await sessionUtilisateur())?.role ?? null;
}

export async function utilisateur(adminSeul = false) {
  const session = await sessionUtilisateur();
  if (!session) redirect("/connexion");
  if (adminSeul && session.role !== "admin") redirect("/tableau");
  return session.role;
}

export async function journaliser(qui: string, action: string) {
  await db()`insert into journal (utilisateur, action) values (${qui}, ${action})`;
}
