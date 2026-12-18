/** URL de l'API côté navigateur. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

/** URL de l'API côté serveur (peut pointer vers le réseau interne Docker). */
export const SERVER_API_URL = process.env.API_INTERNAL_URL ?? API_URL;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "Infinia Finance SA";
export const SLOGAN = "Avec Infinia Finance, osez plus grand";
