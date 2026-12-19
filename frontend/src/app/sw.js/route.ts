import { readdirSync, statSync } from "node:fs";
import path from "node:path";

/**
 * Service worker servi sous /sw.js, généré au build (route statique).
 * Il injecte la configuration (version de build, pages et fichiers à précharger)
 * puis charge la logique commune depuis /sw-core.js.
 * Chaque build produit une nouvelle version : le navigateur détecte la mise à jour.
 */
export const dynamic = "force-static";

/** Pages publiques préchargées à l'installation (les autres sont mises en cache à la visite). */
const PAGES = [
  "/", "/hors-ligne", "/epargne", "/financements", "/simulateur", "/services-en-ligne",
  "/ouvrir-un-compte", "/demande-credit", "/suivi-demande", "/agences", "/contact", "/faq",
  "/actualites", "/a-propos", "/suppression-compte",
];

/** Dossiers de public/ dont tous les fichiers sont préchargés (images, logos, icônes). */
const ASSET_DIRS = ["images", "partners", "brand", "icons"];

function listAssets(): string[] {
  const root = path.join(process.cwd(), "public");
  const out: string[] = ["/favicon.ico", "/favicon.png", "/manifest.webmanifest"];
  const walk = (dir: string) => {
    for (const name of readdirSync(path.join(root, dir))) {
      const rel = `${dir}/${name}`;
      if (statSync(path.join(root, rel)).isDirectory()) walk(rel);
      else if (/\.(png|jpe?g|webp|avif|svg|gif|ico)$/i.test(name)) out.push(`/${rel}`);
    }
  };
  for (const d of ASSET_DIRS) {
    try { walk(d); } catch { /* dossier absent */ }
  }
  return out;
}

export function GET() {
  const config = { version: Date.now().toString(36), pages: PAGES, assets: listAssets(), offline: "/hors-ligne" };
  const body = `self.__INFINIA__ = ${JSON.stringify(config)};\nimportScripts("/sw-core.js?v=${config.version}");\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Service-Worker-Allowed": "/",
    },
  });
}
