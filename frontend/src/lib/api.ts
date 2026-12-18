import { API_URL, SERVER_API_URL } from "./config";
import type { Agency, Article, CreditProduct, FAQItem, HomeData, Paginated, SavingsProduct, SiteSettings } from "./types";

export class ApiError extends Error {
  constructor(public status: number, public data: Record<string, unknown>) {
    super(typeof data?.detail === "string" ? data.detail : `Erreur ${status}`);
  }
}

/**
 * Lecture côté serveur (Server Components) avec cache ISR de 60 s.
 * Renvoie `fallback` si l'API est indisponible pour que le site reste consultable.
 */
async function serverGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${SERVER_API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const getHome = () => serverGet<HomeData | null>("/accueil/", null);
export const getSettings = () => serverGet<SiteSettings | null>("/parametres/", null);
export const getSavings = () => serverGet<SavingsProduct[]>("/epargne/", []);
export const getSaving = (slug: string) => serverGet<SavingsProduct | null>(`/epargne/${slug}/`, null);
export const getCredits = () => serverGet<CreditProduct[]>("/credits/", []);
export const getCredit = (slug: string) => serverGet<CreditProduct | null>(`/credits/${slug}/`, null);
export const getArticles = (query = "") =>
  serverGet<Paginated<Article>>(`/actualites/${query}`, { count: 0, next: null, previous: null, results: [] });
export const getArticle = (slug: string) => serverGet<Article | null>(`/actualites/${slug}/`, null);
export const getAgencies = () => serverGet<Agency[]>("/agences/", []);
export const getFaq = () => serverGet<FAQItem[]>("/faq/", []);

/** Appel côté navigateur (formulaires, espace client). */
export async function clientFetch<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, headers, ...rest } = init;
  const isForm = rest.body instanceof FormData;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

/** Transforme les erreurs DRF en dictionnaire { champ: message }. */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError)) return { _: "Connexion impossible. Vérifiez votre réseau et réessayez." };
  if (err.status === 429) return { _: "Trop de tentatives. Merci de réessayer un peu plus tard." };
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(err.data ?? {})) {
    const key = k === "non_field_errors" || k === "detail" ? "_" : k;
    out[key] = Array.isArray(v) ? String(v[0]) : String(v);
  }
  if (!Object.keys(out).length) out._ = "Une erreur est survenue.";
  return out;
}
