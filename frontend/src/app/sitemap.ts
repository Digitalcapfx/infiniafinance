import type { MetadataRoute } from "next";

import { getArticles, getCredits, getSavings } from "@/lib/api";
import { SITE_URL } from "@/lib/config";

const STATIC = ["", "/a-propos", "/epargne", "/financements", "/simulateur", "/services-en-ligne", "/ouvrir-un-compte",
  "/demande-credit", "/actualites", "/agences", "/contact", "/faq", "/mentions-legales", "/suppression-compte"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [savings, credits, articles] = await Promise.all([getSavings(), getCredits(), getArticles()]);
  return [
    ...STATIC.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.7 : 1 })),
    ...savings.map((p) => ({ url: `${SITE_URL}/epargne/${p.slug}`, priority: 0.8 })),
    ...credits.map((p) => ({ url: `${SITE_URL}/financements/${p.slug}`, priority: 0.8 })),
    ...articles.results.map((a) => ({ url: `${SITE_URL}/actualites/${a.slug}`, lastModified: a.published_at, priority: 0.5 })),
  ];
}
