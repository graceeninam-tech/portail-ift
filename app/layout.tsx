import "./globals.css";

export const metadata = { title: "Portail des communautés tech de Lomé" };

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
