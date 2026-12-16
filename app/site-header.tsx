import Image from "next/image";
import Link from "next/link";
import { deconnecter } from "./actions";
import type { Role } from "@/lib/base";
import { db, lireBase } from "@/lib/base";
import ThemeToggle from "./theme-toggle";
import UiIcon from "./ui-icon";
import InstallAppButton from "./install-app-button";

type Props = {
  currentPath: string;
  role?: Role;
  notificationCount?: number;
};

export default async function SiteHeader({
  currentPath,
  role,
  notificationCount: notificationCountProp,
}: Props) {
  let notificationCount = notificationCountProp ?? 0;
  if (role === "admin" && notificationCountProp === undefined) {
    const [responsables, autresDemandes] = await Promise.all([
      lireBase(() =>
        db()`select count(*)::int as total from comptes_responsables where statut = 'en_attente'`,
      ),
      lireBase(() =>
        db()`select count(*)::int as total from demandes_communautes where statut = 'en_attente'`,
      ),
    ]);
    if (responsables.ok && autresDemandes.ok) {
      const total = Number(responsables.donnees[0]?.total ?? 0) +
        Number(autresDemandes.donnees[0]?.total ?? 0);
      notificationCount = Number.isSafeInteger(total) && total >= 0 ? total : -1;
    } else {
      notificationCount = -1;
    }
  }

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
          <summary
            className="site-menu-toggle"
            aria-label={`Menu de navigation${role === "admin" && notificationCount > 0 ? `, ${notificationCount} demandes en attente` : notificationCount < 0 && role === "admin" ? ", demandes à vérifier" : ""}`}
          >
            <span className="site-menu-icon" aria-hidden="true"><span /></span>
            <span className="site-menu-label">Menu</span>
            {role === "admin" && notificationCount !== 0 && (
              <span className="site-menu-notification-badge" aria-hidden="true">
                {notificationCount < 0 ? "!" : notificationCount}
              </span>
            )}
          </summary>
          <div className="site-menu-panel">
            <p className="site-menu-heading">Navigation</p>
            <nav aria-label="Navigation principale">
              <ul className="site-menu-links">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={currentPath === href ? "page" : undefined}
                      aria-label={role === "admin" && href === "/responsables"
                        ? `Demandes responsables${notificationCount > 0 ? `, ${notificationCount} en attente` : notificationCount < 0 ? ", nombre indisponible" : ""}`
                        : undefined}
                    >
                      {label}
                      {role === "admin" && href === "/responsables" && notificationCount !== 0 && (
                        <span className="header-notification-badge" aria-hidden="true">
                          {notificationCount < 0 ? "!" : notificationCount}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link href={espaceHref} className="site-menu-cta">
              {role ? "Accéder au tableau de bord" : "Accéder à l’espace"}
              <UiIcon name="arrow-up-right" />
            </Link>
            <InstallAppButton />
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
