import "./globals.css";
import Script from "next/script";
import ScrollReveal from "./scroll-reveal";

export const metadata = {
  title: "Espace Communautés — Institut français du Togo",
  description: "L’espace des communautés tech de Lomé, animé par l'Institut français du Togo.",
  icons: {
    apple: "/ift-app-icon-192.png",
  },
};

export default function Racine({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <Script id="theme-initializer" strategy="beforeInteractive">
          {`(() => {
            const key = "ift-color-scheme";
            let theme;
            try {
              const saved = window.localStorage.getItem(key);
              theme = saved === "light" || saved === "dark"
                ? saved
                : (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
            } catch (error) {
              if (!(error instanceof DOMException) || error.name !== "SecurityError") throw error;
              theme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
            }
            document.documentElement.dataset.theme = theme;
          })();`}
        </Script>
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}
