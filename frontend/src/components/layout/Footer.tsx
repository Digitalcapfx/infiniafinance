import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { SLOGAN } from "@/lib/config";
import type { SiteSettings } from "@/lib/types";

import Logo from "./Logo";
import SocialLinks from "./SocialLinks";

const COLUMNS = [
  {
    title: "Nos produits",
    links: [
      ["Épargne journalière", "/epargne/epargne-journaliere"],
      ["Épargne classique", "/epargne/epargne-classique"],
      ["Crédit petit commerce", "/financements/credit-petit-commerce"],
      ["Crédit PME", "/financements/credit-pme"],
      ["Tous les financements", "/financements"],
    ],
  },
  {
    title: "Liens rapides",
    links: [
      ["Ouvrir un compte", "/ouvrir-un-compte"],
      ["Demander un crédit", "/demande-credit"],
      ["Simulateur de crédit", "/simulateur"],
      ["Suivre ma demande", "/suivi-demande"],
      ["Espace client", "/espace-client"],
    ],
  },
  {
    title: "Infinia Finance",
    links: [
      ["À propos", "/a-propos"],
      ["Nos agences", "/agences"],
      ["Actualités & conseils", "/actualites"],
      ["FAQ", "/faq"],
      ["Contact", "/contact"],
    ],
  },
];

/** Pied de page sur fond clair : le logo reste sur zone claire, comme l'exige la charte. */
export default function Footer({ settings }: { settings: SiteSettings | null }) {
  const s = settings;
  return (
    <footer className="mt-24 border-t-4 border-infinia-cyan bg-infinia-mist">
      <div className="container-infinia grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo size={88} />
          <p className="mt-4 font-display text-sm text-infinia-blue">{SLOGAN}</p>
          <ul className="mt-6 space-y-2.5 text-sm text-infinia-anthracite">
            <li className="flex gap-2"><MapPin size={18} className="shrink-0 text-infinia-orange" aria-hidden />{s?.address ?? "Douala, Cameroun"}</li>
            <li className="flex gap-2"><Phone size={18} className="shrink-0 text-infinia-orange" aria-hidden />{s?.phone ?? "+237 6 99 00 00 00"}</li>
            <li className="flex gap-2"><Mail size={18} className="shrink-0 text-infinia-orange" aria-hidden />{s?.email ?? "contact@infinia-finance.cm"}</li>
            <li className="flex gap-2"><Clock size={18} className="shrink-0 text-infinia-orange" aria-hidden />{s?.opening_hours ?? "Lun – Ven : 7h30 – 17h"}</li>
          </ul>
          <p className="mt-6 font-sans text-xs font-bold uppercase tracking-[0.25em] text-infinia-blue">Suivez-nous</p>
          <SocialLinks settings={s} className="mt-3" />
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="mb-4 font-sans text-xs font-bold uppercase tracking-[0.25em] text-infinia-blue">{col.title}</h2>
            <ul className="space-y-2.5 text-sm">
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-10 items-center text-infinia-anthracite hover:text-infinia-orange">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200">
        <div className="container-infinia flex flex-col gap-3 py-6 text-xs text-infinia-anthracite md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Infinia Finance SA · Établissement de microfinance de deuxième catégorie</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/mentions-legales" className="inline-flex min-h-10 items-center hover:text-infinia-orange">Mentions légales</Link>
            <Link href="/mentions-legales#donnees" className="inline-flex min-h-10 items-center hover:text-infinia-orange">Données personnelles</Link>
            <Link href="/suppression-compte" className="inline-flex min-h-10 items-center hover:text-infinia-orange">Supprimer mon compte</Link>
            <Link href="/credits-photos" className="inline-flex min-h-10 items-center hover:text-infinia-orange">Crédits photos</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
