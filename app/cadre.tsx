import Image from "next/image";
import Link from "next/link";
import { deconnecter } from "./actions";
import type { Role } from "@/lib/base";
import ThemeToggle from "./theme-toggle";
import MainNavigation from "./main-navigation";

export default function Cadre({ role, titre, currentPath, children }: { role: Role; titre: string; currentPath: string; children: React.ReactNode }) {
  return (
    <main className="portal-shell">
      <header className="portal-header">
        <Link href="/" className="portal-brand">
          <Image src="/ift.webp" alt="Institut français du Togo" width={92} height={92} className="brand-mark" />
          <span className="brand-copy">
            <strong>Espace Institut français</strong>
            <span>Communautés · Togo</span>
          </span>
        </Link>
        <div className="portal-account">
          <span className="access-state">{role === "admin" ? "Institut français" : "Communauté"}</span>
          <div className="portal-account-actions">
            <ThemeToggle />
            <form action={deconnecter} className="logout-form">
              <button className="logout-button">Déconnexion</button>
            </form>
          </div>
        </div>
      </header>
      <MainNavigation role={role} currentPath={currentPath} />
      <section className="page-heading">
        <div>
          <p className="eyebrow">Espace Communautés de l&apos;Institut français du Togo</p>
          <h1>{titre}</h1>
        </div>
        <span className="page-heading-meta">Espace Institut français</span>
      </section>
      <div className="portal-content">{children}</div>
      <footer className="portal-footer">
        <span>Espace Communautés · Institut français du Togo</span>
        <Link href="/mentions-legales" className="footer-link">Mentions légales et données</Link>
      </footer>
    </main>
  );
}
