import { Suspense } from "react";
import Link from "next/link";
import type { Role } from "@/lib/base";
import SiteHeader from "./site-header";

export default function Cadre({ role, titre, currentPath, children }: { role?: Role; titre: string; currentPath: string; children: React.ReactNode }) {
  return (
    <main className="portal-shell">
      <Suspense fallback={<SiteHeader role={role} currentPath={currentPath} notificationCount={0} />}>
        <SiteHeader role={role} currentPath={currentPath} />
      </Suspense>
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
