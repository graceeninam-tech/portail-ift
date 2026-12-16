import Image from "next/image";
import Link from "next/link";
import CommunityNetwork, { type NetworkCommunity } from "./community-network";
import UiIcon from "./ui-icon";
import SiteHeader from "./site-header";

const reseau: NetworkCommunity[] = [
  {
    nom: "GDG (Google Developer Groups Lomé)",
    categorie: "COMMUNAUTÉ DE DÉVELOPPEURS GOOGLE",
    description: "La communauté Google Developer Groups de Lomé partage ses expériences et explore les technologies Google. DevFest Lomé en est l’événement phare.",
    image: "/gdg.jpg",
    style: "ecosystem-art",
  },
  {
    nom: "Notion Togo",
    categorie: "NUMÉRIQUE, ORGANISATION & PRODUCTIVITÉ",
    description: "Une communauté autour des usages numériques, de l’organisation et de la productivité. Notion Togo Meetup est l’une de ses rencontres.",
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
    nom: "Python Togo",
    categorie: "COMMUNAUTÉ PYTHON",
    description: "Une communauté pour apprendre, pratiquer et partager autour du langage Python. PyCon Togo 2026 est l’un de ses événements.",
    image: "/pycon.jpg",
    style: "ecosystem-art ecosystem-art--light",
  },
  {
    nom: "TDEV",
    categorie: "COMMUNAUTÉ DE DÉVELOPPEURS",
    description: "Un espace pour échanger sur le développement logiciel, les pratiques et les projets locaux. TDEV Festival en est l’événement phare.",
    image: "/tdev.jpg",
    style: "ecosystem-art",
  },
];

export default function Accueil() {
  const repères = [
    { valeur: String(reseau.length).padStart(2, "0"), libelle: "communautés tech" },
    { valeur: "01", libelle: "institution hôte" },
    { valeur: "Lomé", libelle: "un écosystème en mouvement" },
  ];

  const etapes = [
    {
      numero: "01",
      titre: "Découvrez les communautés",
      description: "Explorez les groupes qui font vivre les métiers et les idées du numérique à Lomé.",
      href: "/communautes",
      action: "Explorer le réseau",
    },
    {
      numero: "02",
      titre: "Participez aux rencontres",
      description: "Suivez les événements, les ateliers et les moments de partage de l’écosystème.",
      href: "/evenements",
      action: "Voir les événements",
    },
    {
      numero: "03",
      titre: "Faites grandir les idées",
      description: "Un espace commun pour connecter les initiatives et construire la suite ensemble.",
      href: "/connexion",
      action: "Accéder à l’espace",
    },
  ];

  return (
    <main className="landing-shell">
      <SiteHeader currentPath="/" />

      <section className="landing-hero" aria-labelledby="landing-title">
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
          <span className="landing-kicker">Communautés tech · Lomé, Togo</span>
          <h1 className="landing-title" id="landing-title">Les idées<br />se <span>rencontrent.</span></h1>
          <p className="landing-description">
            Découvrez celles et ceux qui font avancer le numérique à Lomé. Un réseau vivant, porté par la rencontre et le partage.
          </p>
          <div className="landing-actions">
            <Link href="/communautes" className="landing-cta">
              Explorer les communautés <UiIcon name="arrow-up-right" />
            </Link>
            <Link href="/evenements" className="landing-secondary">
              Voir les événements <UiIcon name="arrow-up-right" />
            </Link>
            <aside className="landing-host-note" aria-label="Institution hôte : Institut français du Togo">
              <Image src="/ift.webp" alt="" width={42} height={42} className="landing-host-image" />
              <span>
                <small>Institution hôte</small>
                <strong>Institut français du Togo</strong>
              </span>
            </aside>
          </div>
        </div>
      </section>

      <section className="landing-proof" aria-label="Les services de l’Espace Communautés">
        <Link href="/communautes" className="landing-proof-item">
          <span className="landing-proof-index">01</span>
          <span className="landing-proof-copy">
            <strong>Communautés actives</strong>
            <small>Découvrez les groupes tech de Lomé</small>
          </span>
          <UiIcon name="arrow-up-right" />
        </Link>
        <Link href="/evenements" className="landing-proof-item">
          <span className="landing-proof-index">02</span>
          <span className="landing-proof-copy">
            <strong>Historique des événements</strong>
            <small>Retrouvez les rencontres et activités</small>
          </span>
          <UiIcon name="arrow-up-right" />
        </Link>
        <Link href="/conventions" className="landing-proof-item">
          <span className="landing-proof-index">03</span>
          <span className="landing-proof-copy">
            <strong>Suivi des conventions</strong>
            <small>Consultez engagements et échéances</small>
          </span>
          <UiIcon name="arrow-up-right" />
        </Link>
      </section>

      <section className="landing-stats" aria-label="L’écosystème en quelques repères">
        {repères.map(({ valeur, libelle }) => (
          <div className="landing-stat" key={libelle}>
            <strong>{valeur}</strong>
            <span>{libelle}</span>
          </div>
        ))}
      </section>

      <section className="how-it-works" aria-labelledby="how-it-works-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Un réseau fait pour avancer</p>
            <h2 id="how-it-works-title">Comment ça marche&nbsp;?</h2>
          </div>
          <span>DE LA RENCONTRE À L’ACTION</span>
        </div>
        <ol className="how-steps">
          {etapes.map(({ numero, titre, description, href, action }) => (
            <li className="how-step" key={numero}>
              <span className="how-step-number">{numero}</span>
              <h3>{titre}</h3>
              <p>{description}</p>
              <Link href={href} className="how-step-link">
                {action} <UiIcon name="arrow-up-right" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="ecosystem-section" id="reseau" aria-labelledby="ecosystem-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">L’écosystème tech de Lomé</p>
            <h2 id="ecosystem-title">Des communautés qui font bouger les lignes</h2>
          </div>
          <span>LOMÉ / TG</span>
        </div>
        <CommunityNetwork communities={reseau} />
      </section>

      <section className="landing-cta-panel" aria-labelledby="landing-cta-title">
        <span className="landing-cta-orbit landing-cta-orbit--one" aria-hidden="true" />
        <span className="landing-cta-orbit landing-cta-orbit--two" aria-hidden="true" />
        <div>
          <p className="eyebrow">La prochaine rencontre commence ici</p>
          <h2 id="landing-cta-title">Une idée, une communauté, un nouvel élan.</h2>
          <p>Rejoignez le mouvement et prenez part aux prochaines initiatives tech de Lomé.</p>
        </div>
        <div className="landing-cta-actions">
          <Link href="/communautes" className="landing-cta">
            Découvrir le réseau <UiIcon name="arrow-up-right" />
          </Link>
          <Link href="/evenements" className="landing-cta-secondary">
            Explorer les événements
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <Link href="/" className="landing-footer-logo">
            <Image src="/ift.webp" alt="" width={42} height={42} />
            <span>
              <strong>Espace Communautés</strong>
              <small>Institut français du Togo · Lomé</small>
            </span>
          </Link>
          <p>Le point de rencontre des communautés tech de Lomé.</p>
        </div>
        <nav className="landing-footer-column" aria-label="Explorer">
          <strong>Explorer</strong>
          <Link href="/communautes">Communautés</Link>
          <Link href="/evenements">Événements</Link>
          <Link href="/conventions">Conventions</Link>
        </nav>
        <div className="landing-footer-column landing-footer-host">
          <span className="landing-footer-label">Institution hôte</span>
          <strong>Institut français du Togo</strong>
          <p>Un lieu d’accueil et de partage pour les initiatives de l’écosystème numérique.</p>
        </div>
        <div className="landing-footer-bottom">
          <span>© Espace Communautés · Lomé, Togo</span>
          <Link href="/mentions-legales">Mentions légales et données</Link>
          <Link href="/connexion">Accès à l’espace</Link>
        </div>
      </footer>
    </main>
  );
}