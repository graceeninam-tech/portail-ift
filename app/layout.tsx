import "./globals.css";

export const metadata = {
  title: "Espace Communautés — Institut français du Togo",
  description: "L’espace des communautés tech de Lomé, animé par l'Institut français du Togo.",
};

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
