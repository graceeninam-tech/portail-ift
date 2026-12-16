import Link from "next/link";
import UiIcon from "../ui-icon";
import ThemeToggle from "../theme-toggle";
import MainNavigation from "../main-navigation";

export const metadata = {
  title: "Mentions légales et données | Espace Communautés — Institut français du Togo",
};

export default function MentionsLegales() {
  return (
    <main className="legal-shell">
      <MainNavigation currentPath="/mentions-legales" />
      <header className="legal-header">
        <div className="legal-header-top">
          <Link href="/" className="legal-brand">Espace Institut français <span>Retour à l’accueil <UiIcon name="arrow-up-right" /></span></Link>
          <ThemeToggle />
        </div>
        <p className="eyebrow">Prototype de hackathon</p>
        <h1>Mentions légales<br />et données personnelles</h1>
        <p>Une présentation simple des données utilisées par cette maquette et de leur usage pendant le pilote.</p>
      </header>

      <article className="legal-card">
        <section className="legal-section">
          <h2>Cadre du projet et contact</h2>
          <p>Ce prototype est réalisé dans le cadre de l’Institut français du Togo, à Lomé, Togo.</p>
          <p><strong>Responsable de traitement :</strong> identité juridique à confirmer par l’Institut avant toute mise en service.</p>
          <p><strong>Contact de démonstration :</strong> à personnaliser par l’Institut français du Togo avec une adresse officielle.</p>
        </section>

        <section className="legal-section">
          <h2>Les données utilisées</h2>
          <p>La maquette peut enregistrer le nom, le domaine et les coordonnées professionnelles d’un référent de communauté, ainsi que son accord. Elle conserve aussi les titres, dates, lieux, comptes rendus et nombres de participants des événements, les informations de convention et les actions réalisées dans cet espace.</p>
          <p>Les comptes rendus d’événement ne doivent pas contenir de noms, coordonnées ou autres informations personnelles sur les participants. L’espace suit des nombres de participation, pas des listes de personnes.</p>
        </section>

        <section className="legal-section">
          <h2>Pourquoi et sur quelle base</h2>
          <p>Les informations servent à organiser et évaluer le pilote des communautés tech de Lomé : suivi des activités, conventions et indicateurs de participation.</p>
          <p>Le formulaire de communauté exige un consentement explicite avant d’enregistrer les coordonnées d’un référent. Le consentement est conservé avec la fiche. Les autres traitements et leurs bases légales doivent être validés par l’Institut avant le passage en production.</p>
        </section>

        <section className="legal-section">
          <h2>Accès et hébergement</h2>
          <p>Les visiteurs peuvent consulter l’accueil et cette notice. Le compte Admin Institut accède aux fonctions d’administration, conventions et journal. Le compte Responsable communauté est un compte de démonstration partagé, limité à la communauté n° 1; il ne représente pas encore une gestion individuelle multi-communautés.</p>
          <p>L’application est hébergée sur Vercel et les données sont stockées dans Neon Postgres. Les régions d’hébergement, transferts éventuels et conditions des prestataires sont à vérifier par l’Institut avant le déploiement réel.</p>
          <p>La session de connexion utilise un cookie de huit heures, protégé par les attributs HttpOnly et SameSite; l’attribut Secure est activé en production. La génération optionnelle du bilan transmet uniquement des totaux agrégés à un service d’IA, sans noms ni coordonnées.</p>
        </section>

        <section className="legal-section">
          <h2>Durée, droits et suppression</h2>
          <p>Les données sont prévues pour la durée du pilote et son évaluation, puis doivent être supprimées ou anonymisées. Cette maquette ne déclenche pas encore de purge automatique : l’équipe du projet doit effectuer et vérifier la suppression à la clôture du pilote.</p>
          <p>Pour demander l’accès, la rectification ou la suppression des données, retirer un consentement ou poser une question, utiliser le contact officiel que l’Institut ajoutera à cette page.</p>
        </section>

        <section className="legal-section">
          <h2>Cadre de protection</h2>
          <p>Le prototype vise la minimisation des données et le recueil d’un consentement explicite lorsque nécessaire, en référence au RGPD et à la loi togolaise n° 2019-014 relative à la protection des données à caractère personnel.</p>
          <p className="legal-note">Notice de démonstration, non validée juridiquement. Avant toute mise en production, l’Institut doit confirmer le responsable de traitement, les bases légales, le contact, les durées, les transferts et les procédures d’exercice des droits.</p>
        </section>
      </article>

      <footer className="legal-footer">
        <span>Espace Communautés · Lomé, Togo</span>
        <Link href="/">Retour à l’accueil</Link>
      </footer>
    </main>
  );
}
