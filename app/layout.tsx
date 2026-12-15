import "./globals.css";

export const metadata = {
  title: "IFT-CHRONO | Communautés tech de Lomé",
  description: "Le portail des communautés tech de Lomé, animé par l'Institut français du Togo.",
};

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
