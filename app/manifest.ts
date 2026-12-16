import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Espace Communautés — Institut français du Togo",
    short_name: "Espace IFT",
    description: "Les communautés tech de Lomé et leurs rendez-vous.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f0e7",
    theme_color: "#102b3b",
    icons: [
      {
        src: "/ift-app-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/ift-app-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
