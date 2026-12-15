import Image from "next/image";
import Link from "next/link";

const reseau = [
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
        <Link href="/connexion" className="landing-top-link">Accéder à l’espace ↗</Link>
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
          <span className="landing-kicker">Lomé · Des idées en mouvement</span>
          <h1 className="landing-title">Les idées<br />se <span>rencontrent.</span></h1>
          <p className="landing-description">
            Des personnes curieuses, des idées généreuses et des projets qui font grandir
            la tech à Lomé. L’Espace Communautés aide les communautés à se retrouver et à avancer.
          </p>
          <div className="landing-actions">
            <Link href="/connexion" className="landing-cta">Entrer dans l’espace <span aria-hidden="true">↗</span></Link>
            <a href="#reseau" className="landing-secondary">Explorer le réseau</a>
          </div>
        </div>
      </section>

      <section className="landing-overview" aria-label="Fonctionnalités de l’espace">
        <Link href="/communautes" className="overview-item">
          <span className="overview-index">01 / SE RETROUVER</span>
          <div><strong>Communautés</strong><span>Des personnes qui partagent</span></div>
        </Link>
        <Link href="/evenements" className="overview-item">
          <span className="overview-index">02 / PARTAGER</span>
          <div><strong>Événements</strong><span>Des idées qui prennent vie</span></div>
        </Link>
        <Link href="/conventions" className="overview-item">
          <span className="overview-index">03 / CONSTRUIRE</span>
          <div><strong>Conventions</strong><span>Des projets qui durent</span></div>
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
        <div className="ecosystem-grid">
          {reseau.map((item) => (
            <article className="ecosystem-card" key={item.nom}>
              <div className={item.style}>
                <Image src={item.image} alt={item.nom} fill sizes="(max-width: 640px) 50vw, (max-width: 900px) 33vw, 180px" className="ecosystem-image" />
              </div>
              <div className="ecosystem-copy">
                <strong>{item.nom}</strong>
                <span className="asset-caption">{item.categorie}</span>
                <p className="ecosystem-description">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
        <aside className="host-card" aria-label="Institution hôte">
          <div className="ecosystem-art ecosystem-art--host">
            <Image src="/ift.webp" alt="" fill sizes="100px" className="ecosystem-image" />
          </div>
          <div className="host-copy">
            <span className="asset-caption">INSTITUTION HÔTE</span>
            <strong>Institut français du Togo</strong>
            <p>L’Institut français du Togo accueille et accompagne les rencontres des communautés de l’écosystème tech à Lomé.</p>
          </div>
        </aside>
      </section>

      <footer className="landing-footer">
        <span>ESPACE COMMUNAUTAIRE · INSTITUT FRANÇAIS DU TOGO</span>
        <Link href="/mentions-legales">Mentions légales et données</Link>
      </footer>
    </main>
  );
}