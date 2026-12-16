import { Suspense } from "react";
import Link from "next/link";
import {
  connecter,
  connecterResponsable,
  inscrireResponsable,
} from "../actions";
import UiIcon from "../ui-icon";
import SiteHeader from "../site-header";
import { db } from "@/lib/base";

type Props = {
  searchParams: Promise<{
    erreur?: string;
    inscription?: string;
    responsable?: string;
  }>;
};

export default function Page({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-6">Chargement…</p>}>
      <Connexion searchParams={searchParams} />
    </Suspense>
  );
}

async function Connexion({ searchParams }: Props) {
  const { erreur, inscription, responsable } = await searchParams;
  const communautes = await db()`select id, nom from communautes order by nom`;
  return (
    <main className="login-shell">
      <SiteHeader currentPath="/connexion" />
      <section className="login-card">
        <p className="eyebrow">Ravis de vous retrouver</p>
        <h1>Connexion</h1>
        <p>Consultez les activités publiques ou connectez-vous à votre espace responsable.</p>
        {erreur && <p className="login-error">Mot de passe incorrect. Réessayez.</p>}
        {responsable === "en-attente" && <p className="form-note form-note--pending" role="status">Votre demande est bien reçue. L’Admin Institut doit l’approuver avant votre première connexion.</p>}
        {responsable === "non-approuve" && <p className="login-error" role="alert">Ce compte n’est pas approuvé. Contactez l’Admin Institut si vous pensez qu’il s’agit d’une erreur.</p>}
        {responsable === "indisponible" && <p className="login-error" role="alert">La connexion responsable est momentanément indisponible. L’administrateur doit vérifier la migration Neon et réessayer.</p>}
        {inscription === "envoyee" && <p className="form-note form-note--pending" role="status">Demande envoyée. Vous pourrez vous connecter après validation par l’Admin Institut.</p>}
        {inscription === "existe" && <p className="login-error" role="alert">Un compte utilise déjà cette adresse e-mail.</p>}
        {inscription === "invalide" && <p className="login-error" role="alert">Vérifiez les informations : mot de passe de 12 caractères minimum, confirmation identique et communauté valide.</p>}
        {inscription === "indisponible" && <p className="login-error" role="alert">L’inscription est momentanément indisponible. L’administrateur doit vérifier la migration Neon et réessayer.</p>}
        <section className="login-form-section">
          <h2>Admin Institut ou compte démo</h2>
          <form action={connecter}>
          <select name="role" aria-label="Type de compte">
            <option value="admin">Admin Institut</option>
            <option value="responsable">Responsable démo</option>
          </select>
          <input name="motDePasse" type="password" placeholder="Mot de passe" required />
          <button>Se connecter <UiIcon name="arrow-up-right" /></button>
          </form>
        </section>
        <section className="login-form-section">
          <h2>Connexion responsable</h2>
          <form action={connecterResponsable}>
            <input name="email" type="email" placeholder="Adresse e-mail" autoComplete="email" required maxLength={254} />
            <input name="motDePasse" type="password" placeholder="Mot de passe" autoComplete="current-password" required />
            <button>Se connecter à mon espace <UiIcon name="arrow-up-right" /></button>
          </form>
        </section>
        <section className="login-form-section">
          <h2>Créer un compte responsable</h2>
          <p>Votre compte sera lié à une seule communauté et activé après validation par l’Admin Institut.</p>
          <form action={inscrireResponsable}>
            <input name="nom" placeholder="Nom complet" autoComplete="name" required maxLength={100} />
            <input name="email" type="email" placeholder="Adresse e-mail" autoComplete="email" required maxLength={254} />
            <select name="communauteId" aria-label="Votre communauté" required>
              <option value="">Choisir une communauté</option>
              {communautes.map((communaute) => <option key={communaute.id} value={communaute.id}>{communaute.nom}</option>)}
            </select>
            <input name="motDePasse" type="password" placeholder="Mot de passe (12 caractères minimum)" autoComplete="new-password" minLength={12} required />
            <input name="confirmation" type="password" placeholder="Confirmer le mot de passe" autoComplete="new-password" minLength={12} required />
            <button disabled={communautes.length === 0}>Envoyer ma demande <UiIcon name="arrow-up-right" /></button>
          </form>
        </section>
        <div className="login-links">
          <Link href="/" className="login-back"><UiIcon name="arrow-left" /> Retour à l’accueil</Link>
          <Link href="/mentions-legales" className="login-back">Mentions légales</Link>
        </div>
      </section>
    </main>
  );
}
