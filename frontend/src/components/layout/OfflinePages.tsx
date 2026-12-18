"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Titres lisibles des principales pages, pour la liste « disponible hors ligne ». */
const LABELS: Record<string, string> = {
  "/": "Accueil", "/epargne": "Épargne", "/financements": "Financements", "/simulateur": "Simulateur de crédit",
  "/services-en-ligne": "Services en ligne", "/ouvrir-un-compte": "Ouvrir un compte", "/demande-credit": "Demande de crédit",
  "/suivi-demande": "Suivre ma demande", "/agences": "Nos agences", "/contact": "Contact", "/faq": "Questions fréquentes",
  "/actualites": "Actualités", "/a-propos": "À propos",
};

const label = (p: string) =>
  LABELS[p] ?? decodeURIComponent(p.split("/").filter(Boolean).pop() ?? p).replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Liste les pages réellement présentes dans le cache du navigateur. */
export default function OfflinePages() {
  const [pages, setPages] = useState<string[] | null>(null);

  useEffect(() => {
    if (!("caches" in window)) return setPages([]);
    (async () => {
      const found = new Set<string>();
      for (const name of await caches.keys()) {
        if (!name.startsWith("infinia-precache-") && name !== "infinia-runtime") continue;
        for (const req of await (await caches.open(name)).keys()) {
          const u = new URL(req.url);
          if (u.origin === location.origin && !/\.[a-z0-9]+$/i.test(u.pathname) && !u.pathname.startsWith("/_next")
            && u.pathname !== "/hors-ligne") found.add(u.pathname);
        }
      }
      setPages([...found].sort((a, b) => (LABELS[a] ? 0 : 1) - (LABELS[b] ? 0 : 1) || a.localeCompare(b)));
    })().catch(() => setPages([]));
  }, []);

  if (pages === null) return null;
  if (!pages.length) return <p className="text-sm text-infinia-anthracite">Aucune page enregistrée pour le moment.</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {pages.map((p) => (
        <li key={p}>
          <Link href={p} prefetch={false} className="flex min-h-12 items-center rounded-xl bg-infinia-mist px-4 text-sm font-semibold text-infinia-blue hover:bg-infinia-cyan/15">
            {label(p)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
