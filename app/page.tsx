import Image from "next/image";
import Link from "next/link";

const reseau = [
  { nom: "DevFest Lomé", categorie: "GDG", image: "/gdg.jpg", style: "ecosystem-art" },
  { nom: "Notion Togo Meetup", categorie: "COMMUNAUTÉ", image: "/notion.jpg", style: "ecosystem-art ecosystem-art--light" },
  { nom: "Les Pros de la Tech", categorie: "PROSTECH", image: "/prostech.jpg", style: "ecosystem-art" },
  { nom: "PyCon Togo 2026", categorie: "PYCON", image: "/pycon.jpg", style: "ecosystem-art ecosystem-art--light" },
  { nom: "TDev", categorie: "COMMUNAUTÉ", image: "/tdev.jpg", style: "ecosystem-art" },
  { nom: "Institut français du Togo", categorie: "PARTENAIRE", image: "/ift.webp", style: "ecosystem-art" },
];

export default function Accueil() {
  return (
    <main className="landing-shell">
      <header className="landing-topbar">
        <Link href="/" className="landing-brand">
          <Image src="/ift.webp" alt="" width={78} height={78} className="landing-brand-image" />
          <span className="landing-brand-copy">
            <strong>IFT / CHRONO</strong>
            <span>Institut français du Togo</span>
          </span>
        </Link>
        <Link href="/connexion" className="landing-top-link">Accès portail ↗</Link>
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
            la tech à Lomé. IFT-CHRONO aide les communautés à se retrouver et à avancer.
          </p>
          <div className="landing-actions">
            <Link href="/connexion" className="landing-cta">Entrer dans le portail <span aria-hidden="true">↗</span></Link>
            <a href="#reseau" className="landing-secondary">Explorer le réseau</a>
          </div>
        </div>
      </section>

      <section className="landing-overview" aria-label="Fonctionnalités du portail">
        <article className="overview-item">
          <span className="overview-index">01 / SE RETROUVER</span>
          <div><strong>Communautés</strong><span>Des personnes qui partagent</span></div>
        </article>
        <article className="overview-item">
          <span className="overview-index">02 / PARTAGER</span>
          <div><strong>Événements</strong><span>Des idées qui prennent vie</span></div>
        </article>
        <article className="overview-item">
          <span className="overview-index">03 / CONSTRUIRE</span>
          <div><strong>Conventions</strong><span>Des projets qui durent</span></div>
        </article>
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
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <span>IFT-CHRONO / PORTAIL COMMUNAUTAIRE</span>
        <Link href="/mentions-legales">Mentions légales et données</Link>
      </footer>
    </main>
  );
}