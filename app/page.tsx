import Image from "next/image";
import Link from "next/link";
import CommunityNetwork, { type NetworkCommunity } from "./community-network";
import UiIcon from "./ui-icon";
import ThemeToggle from "./theme-toggle";

const reseau: NetworkCommunity[] = [
  {
    nom: "DevFest Lomé",
    categorie: "DÉVELOPPEURS GOOGLE (GDG)",
    description: "Des développeurs se retrouvent pour partager leurs expériences et explorer les technologies Google.",
    image: "/gdg.jpg",
    style: "ecosystem-art",
  },
  {
    nom: "Notion Togo Meetup",
    categorie: "PRODUCTIVITÉ & OUTILS COLLABORATIFS",
    description: "Un espace d’échange autour de Notion, de l’organisation du travail et du partage de méthodes.",
    image: "/notion.jpg",
    style: "ecosystem-art ecosystem-art--light",
  },
  {
    nom: "Les Pros de la Tech",
    categorie: "RÉSEAU PROFESSIONNEL",
    description: "Met en relation les professionnels du numérique et favorise l’entraide dans l’écosystème togolais.",
    image: "/prostech.jpg",
    style: "ecosystem-art",
  },
  {
    nom: "PyCon Togo 2026",
    categorie: "COMMUNAUTÉ PYTHON",
    description: "Des rencontres et ateliers pour apprendre, pratiquer et partager autour de Python.",
    image: "/pycon.jpg",
    style: "ecosystem-art ecosystem-art--light",
  },
  {
    nom: "TDev",
    categorie: "COMMUNAUTÉ DE DÉVELOPPEURS",
    description: "Un espace pour échanger sur le développement logiciel, les pratiques et les projets locaux.",
    image: "/tdev.jpg",
    style: "ecosystem-art",
  },
];

export default function Accueil() {
  return (
    <main className="landing-shell">
      <header className="landing-topbar">
        <Link href="/" className="landing-brand">
          <Image src="/ift.webp" alt="" width={78} height={78} className="landing-brand-image" />
          <span className="landing-brand-copy">
            <strong>Espace Institut français</strong>
            <span>Institut français du Togo</span>
          </span>
        </Link>
        <nav className="landing-navigation" aria-label="Navigation principale">
          <ul className="landing-navigation-list">
            <li><Link href="/" className="landing-nav-link" aria-current="page">Accueil</Link></li>
            <li><Link href="/communautes" className="landing-nav-link">Communautés</Link></li>
            <li><Link href="/evenements" className="landing-nav-link">Événements</Link></li>
            <li><Link href="/conventions" className="landing-nav-link">Conventions</Link></li>
            <li><Link href="/connexion" className="landing-nav-link">Espace de gestion</Link></li>
            <li><Link href="/mentions-legales" className="landing-nav-link">Mentions légales</Link></li>
          </ul>
        </nav>
        <div className="landing-top-actions">
          <ThemeToggle />
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-visual">
          <Image
            src="/ift.webp"
            alt="Institut français du Togo à Lomé"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 640px) 100vw, 1120px"
            className="landing-visual-image"
          />
        </div>
        <div className="landing-copy">
          <span className="landing-kicker">Institut français du Togo · Lomé</span>
          <h1 className="landing-title">Les idées<br />se <span>rencontrent.</span></h1>
          <p className="landing-description">
            Le lieu où les communautés tech de Lomé se retrouvent, partagent et construisent ensemble.
          </p>
          <div className="landing-actions">
            <Link href="/communautes" className="landing-cta">Explorer les communautés <UiIcon name="arrow-up-right" /></Link>
            <Link href="/evenements" className="landing-secondary">Voir les événements <UiIcon name="arrow-up-right" /></Link>
          </div>
        </div>
        <div className="landing-floating-note" aria-hidden="true">
          <span>LOMÉ / TG</span>
          <strong>Un écosystème<br />qui avance ensemble</strong>
        </div>
      </section>

      <section className="landing-overview" aria-label="Actions principales">
        <Link href="/communautes" className="overview-item">
          <span className="overview-index">01 / EXPLORER</span>
          <div><strong>Explorer les communautés</strong><span>Découvrez les communautés tech de Lomé.</span></div>
        </Link>
        <Link href="/evenements" className="overview-item">
          <span className="overview-index">02 / CONSULTER</span>
          <div><strong>Consulter l’historique des événements</strong><span>Retrouvez les activités et leurs comptes rendus.</span></div>
        </Link>
        <Link href="/conventions" className="overview-item">
          <span className="overview-index">03 / SUIVRE</span>
          <div><strong>Accéder au suivi des conventions</strong><span>Consultez les conventions et leurs échéances.</span></div>
        </Link>
        <Link href="/connexion" className="overview-item">
          <span className="overview-index">04 / GÉRER</span>
          <div><strong>Se connecter à l’espace de gestion</strong><span>Accédez au tableau de bord selon votre rôle.</span></div>
        </Link>
      </section>

      <section className="ecosystem-section" id="reseau">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Un écosystème vivant</p>
            <h2>Les visages du réseau</h2>
          </div>
          <span>LOMÉ / TG</span>
        </div>
        <CommunityNetwork communities={reseau} />
      </section>

      <footer className="landing-footer">
        <span>ESPACE COMMUNAUTAIRE · INSTITUT FRANÇAIS DU TOGO</span>
        <Link href="/mentions-legales">Mentions légales et données</Link>
      </footer>
    </main>
  );
}