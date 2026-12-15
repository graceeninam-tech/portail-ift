import { Suspense } from "react";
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
    <main className="max-w-sm mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Connexion</h1>
      {erreur && <p className="text-red-700 mb-2">Mot de passe incorrect.</p>}
      <form action={connecter}>
        <select name="role">
          <option value="admin">Admin Institut</option>
          <option value="responsable">Responsable de communauté</option>
        </select>
        <input name="motdepasse" type="password" placeholder="Mot de passe" required />
        <button>Se connecter</button>
      </form>
    </main>
  );
}
