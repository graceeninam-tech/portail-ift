import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connecter } from "../actions";

type Props = { searchParams: Promise<{ erreur?: string }> };

export default function Page({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-6">Chargement…</p>}>
      <Connexion searchParams={searchParams} />
    </Suspense>
  );
}

async function Connexion({ searchParams }: Props) {
  const { erreur } = await searchParams;
  return (
    <main className="login-shell">
      <section className="login-card">
        <Image src="/ift.webp" alt="" width={92} height={92} className="brand-mark" />
        <p className="eyebrow">IFT / CHRONO · ACCÈS SÉCURISÉ</p>
        <h1>Connexion</h1>
        <p>Retrouvez votre espace de suivi des communautés tech de Lomé.</p>
        {erreur && <p className="login-error">Mot de passe incorrect. Réessayez.</p>}
        <form action={connecter}>
          <select name="role" aria-label="Type de compte">
            <option value="admin">Admin Institut</option>
            <option value="responsable">Responsable de communauté</option>
          </select>
          <input name="motdepasse" type="password" placeholder="Mot de passe" required />
          <button>Se connecter <span aria-hidden="true">↗</span></button>
        </form>
        <Link href="/" className="login-back">← Retour à l’accueil</Link>
      </section>
    </main>
  );
}
