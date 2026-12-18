import { BadgeCheck, FileUp, Handshake, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import EmptyState from "@/components/ui/EmptyState";
import PageHero from "@/components/ui/PageHero";
import ProductCard from "@/components/ui/ProductCard";
import SectionTitle from "@/components/ui/SectionTitle";
import { getCredits } from "@/lib/api";
import { formatRate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Financements",
  description: "Crédit petit commerce, fonctionnaire, PME, agricole, équipement, scolaire et immobilier.",
};

const ETAPES = [
  { icon: FileUp, t: "Dépôt du dossier", d: "En ligne ou en agence, avec vos pièces justificatives." },
  { icon: Search, t: "Étude", d: "Un conseiller analyse votre activité et votre capacité de remboursement." },
  { icon: Handshake, t: "Accord de principe", d: "Vous recevez une proposition claire : montant, durée, échéances." },
  { icon: BadgeCheck, t: "Déblocage", d: "Les fonds sont versés sur votre compte ou directement au fournisseur." },
];

export default async function FinancementsPage() {
  const credits = await getCredits();
  return (
    <>
      <PageHero eyebrow="Financements" title="Le bon crédit pour chaque projet"
        intro="Du stock de la commerçante à l'atelier de l'artisan, jusqu'à la PME : des financements adaptés à votre réalité."
        crumbs={[{ label: "Financements" }]} />
      <section className="container-infinia py-16">
        {credits.length === 0 ? <EmptyState message="Nos offres de crédit seront bientôt affichées." /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {credits.map((p) => (
              <ProductCard key={p.slug} href={`/financements/${p.slug}`} icon={p.icon} name={p.name} tagline={p.tagline}
                target={p.target} meta={`Taux indicatif ${formatRate(p.interest_rate)}`} />
            ))}
          </div>
        )}
      </section>
      <section className="bg-infinia-mist py-20">
        <div className="container-infinia">
          <SectionTitle eyebrow="Parcours" title="Votre crédit en 4 étapes" center />
          <ol className="grid gap-5 md:grid-cols-4">
            {ETAPES.map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="card relative p-6">
                <span className="absolute right-5 top-5 font-display text-3xl text-infinia-cyan/30">{i + 1}</span>
                <Icon className="text-infinia-orange" aria-hidden />
                <h3 className="mt-4 text-base">{t}</h3>
                <p className="mt-2 text-sm text-infinia-anthracite">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex justify-center gap-3">
            <Link href="/simulateur" className="btn-outline">Simuler</Link>
            <Link href="/demande-credit" className="btn-accent">Faire une pré-demande</Link>
          </div>
        </div>
      </section>
    </>
  );
}
