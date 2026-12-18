import type { MetadataRoute } from "next";

/** Manifeste PWA : rend le site installable sur l'écran d'accueil du téléphone. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Infinia Finance SA",
    short_name: "Infinia",
    description: "Épargne, crédit et services numériques de proximité – Infinia Finance SA, Cameroun.",
    lang: "fr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#1C449C",
    categories: ["finance", "business"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Simuler un crédit", url: "/simulateur", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Ouvrir un compte", url: "/ouvrir-un-compte", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Nos agences", url: "/agences", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
