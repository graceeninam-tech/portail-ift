import Link from "next/link";
import type { Role } from "@/lib/base";

type Props = {
  role?: Role;
  currentPath: string;
};

export default function MainNavigation({ role, currentPath }: Props) {
  const links: [string, string][] = [["/", "Accueil"]];

  if (role) {
    links.push(["/tableau", "Tableau de bord"]);
    if (role === "admin") links.push(["/communautes", "Communautés"]);
    links.push(["/evenements", "Événements"]);
    if (role === "admin") links.push(["/conventions", "Conventions"], ["/journal", "Journal"]);
  } else {
    links.push(
      ["/communautes", "Communautés"],
      ["/evenements", "Événements"],
      ["/conventions", "Conventions"],
      ["/connexion", "Tableau de bord / Connexion"],
    );
  }

  links.push(["/mentions-legales", "Mentions légales"]);

  return (
    <nav className="main-navigation" aria-label="Navigation principale">
      <ul className="main-navigation-list">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="main-navigation-link"
              aria-current={currentPath === href ? "page" : undefined}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
