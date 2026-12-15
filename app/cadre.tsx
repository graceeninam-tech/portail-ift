import Link from "next/link";
import { deconnecter } from "./actions";
import type { Role } from "@/lib/base";

export default function Cadre({ role, titre, children }: { role: Role; titre: string; children: React.ReactNode }) {
  const liens = [["/tableau", "Tableau de bord"], ["/evenements", "Événements"]];
  if (role === "admin") liens.push(["/communautes", "Communautés"], ["/conventions", "Conventions"], ["/journal", "Journal"]);
  return (
    <main className="max-w-3xl mx-auto p-4">
      <nav className="flex flex-wrap gap-3 items-center border-b pb-3">
        {liens.map(([href, nom]) => <Link key={href} href={href} className="text-blue-700">{nom}</Link>)}
        <form action={deconnecter}><button>Quitter</button></form>
      </nav>
      <h1 className="text-2xl font-bold my-4">{titre}</h1>
      {children}
    </main>
  );
}
