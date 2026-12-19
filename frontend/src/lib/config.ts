/** URL de l'API côté navigateur. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

/** URL de l'API côté serveur (peut pointer vers le réseau interne Docker). */
export const SERVER_API_URL = process.env.API_INTERNAL_URL ?? API_URL;

/**
 * Adresse publique du site (SEO : plan du site, données structurées, logo pour Google, partage).
 * Par défaut le domaine de production : un oubli de variable sur l'hébergeur ne doit jamais publier
 * « localhost ». En local, NEXT_PUBLIC_SITE_URL (.env.local, docker-compose) la remplace.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.infiniafinance.com").replace(/\/$/, "");

export const SITE_NAME = "Infinia Finance SA";
export const SLOGAN = "Avec Infinia Finance, osez plus grand";
