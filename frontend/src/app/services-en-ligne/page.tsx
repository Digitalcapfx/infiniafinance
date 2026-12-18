import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { SERVICES, ServiceLogos } from "@/components/home/DigitalServices";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Services en ligne",
  description: "Mobile Banking, carte GIMAC, transferts nationaux et internationaux avec Infinia Finance SA.",
};

const DETAILS: Record<string, string[]> = {
  "mobile-banking": ["Solde et historique en temps réel", "Versements et retraits via MTN MoMo et Orange Money",
    "Alertes SMS à chaque opération", "Accès sécurisé par code PIN"],
  "carte-gimac": ["Retraits dans tous les GAB du réseau GIMAC (zone CEMAC)", "Paiements chez les commerçants équipés",
    "Opposition immédiate en cas de perte", "Plafonds personnalisables"],
  "transferts-nationaux": ["Envoi entre agences Infinia en quelques minutes", "Paiement des fournisseurs à distance",
    "Frais réduits pour les clients"],
  "transferts-internationaux": ["Réception via Western Union, MoneyGram et Ria", "Fonds crédités sur votre compte ou retirés en agence",
    "Pièce d'identité exigée pour la sécurité de tous"],
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services numériques" title="Gérez votre argent sans quitter votre activité"
        crumbs={[{ label: "Services en ligne" }]} />
      <div className="container-infinia space-y-8 py-16">
        {SERVICES.map(({ id, icon: Icon, title, text, logos }) => (
          <section key={id} id={id} className="card grid scroll-mt-32 gap-8 p-8 md:grid-cols-3">
            <div>
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-infinia-cyan text-white"><Icon size={28} aria-hidden /></span>
              <h2 className="mt-5 text-xl">{title}</h2>
              <ServiceLogos logos={logos} className="mt-4 h-32 rounded-2xl bg-infinia-mist/60 p-3" />
              <p className="mt-3 text-sm text-infinia-anthracite">{text}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 md:col-span-2">
              {DETAILS[id].map((d) => (
                <li key={d} className="flex gap-3 rounded-xl bg-infinia-mist p-4 text-sm"><CheckCircle2 size={20} className="shrink-0 text-infinia-orange" aria-hidden />{d}</li>
              ))}
            </ul>
          </section>
        ))}
        <div className="flex flex-wrap gap-3">
          <Link href="/ouvrir-un-compte" className="btn-accent">Activer ces services</Link>
          <Link href="/faq" className="btn-outline">Questions fréquentes</Link>
        </div>
      </div>
    </>
  );
}
