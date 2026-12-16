import Image from "next/image";
import Link from "next/link";
import { deconnecter } from "./actions";
import type { Role } from "@/lib/base";
import ThemeToggle from "./theme-toggle";
import UiIcon from "./ui-icon";

type Props = {
  currentPath: string;
  role?: Role;
};

export default function SiteHeader({ currentPath, role }: Props) {
  const links: { href: string; label: string }[] = [{ href: "/", label: "Accueil" }];

  if (role) {
    links.push({ href: "/tableau", label: "Tableau de bord" });
    links.push({ href: "/communautes", label: "Communautés" });
    links.push({ href: "/evenements", label: "Événements" });
    if (role === "admin") links.push({ href: "/conventions", label: "Conventions" });
    if (role === "admin") links.push({ href: "/responsables", label: "Demandes responsables" });
    if (role === "admin") links.push({ href: "/journal", label: "Journal des actions" });
  } else {
    links.push(
      { href: "/communautes", label: "Communautés" },
      { href: "/evenements", label: "Événements" },
      { href: "/conventions", label: "Conventions" },
      { href: "/connexion", label: "Tableau de bord / Connexion" },
    );
  }

  links.push({ href: "/mentions-legales", label: "Mentions légales" });

  const espaceHref = role ? "/tableau" : "/connexion";

  return (
    <header className="site-header">
      <Link href="/" className="site-brand">
        <Image src="/ift.webp" alt="" width={44} height={44} className="site-brand-image" />
        <span className="site-brand-copy">
          <strong>Espace Institut français</strong>
          <span>Communautés · Togo</span>
        </span>
      </Link>
      <div className="site-header-actions">
        <ThemeToggle />
        <details className="site-menu">
          <summary className="site-menu-toggle" aria-label="Menu de navigation">
            <span className="site-menu-icon" aria-hidden="true"><span /></span>
            <span className="site-menu-label">Menu</span>
          </summary>
          <div className="site-menu-panel">
            <p className="site-menu-heading">Navigation</p>
            <nav aria-label="Navigation principale">
              <ul className="site-menu-links">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} aria-current={currentPath === href ? "page" : undefined}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link href={espaceHref} className="site-menu-cta">
              {role ? "Accéder au tableau de bord" : "Accéder à l’espace"}
              <UiIcon name="arrow-up-right" />
            </Link>
            {role && (
              <div className="site-menu-account">
                <span>{role === "admin" ? "Institut français" : "Communauté"}</span>
                <form action={deconnecter}>
                  <button type="submit">Déconnexion</button>
                </form>
              </div>
            )}
          </div>
        </details>
      </div>
    </header>
  );
}
