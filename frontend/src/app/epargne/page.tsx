import type { Metadata } from "next";
import Link from "next/link";

import PageHero from "@/components/ui/PageHero";
import ProductCard from "@/components/ui/ProductCard";
import SectionTitle from "@/components/ui/SectionTitle";
import EmptyState from "@/components/ui/EmptyState";
import { getSavings } from "@/lib/api";
import { formatFCFA, formatRate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Produits d'épargne",
  description: "Épargne journalière dès 500 FCFA, épargne classique, dépôt à terme, épargne junior et étudiant.",
};

export default async function EpargnePage() {
  const products = await getSavings();
  return (
    <>
      <PageHero eyebrow="Épargne" title="Mettez de côté, même un peu, chaque jour"
        intro="Des solutions pensées pour les revenus réguliers comme pour les recettes journalières du marché."
        crumbs={[{ label: "Épargne" }]} />
      <section className="container-infinia py-16">
        {products.length === 0 ? <EmptyState message="Nos produits d'épargne seront bientôt affichés." /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.slug} href={`/epargne/${p.slug}`} icon={p.icon} name={p.name} tagline={p.tagline}
                target={p.target} meta={`Dès ${formatFCFA(p.min_deposit)}`} />
            ))}
          </div>
        )}
      </section>

      {products.length > 0 && (
        <section className="container-infinia pb-8">
          <SectionTitle eyebrow="Comparatif" title="Quel produit vous correspond ?" />
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="bg-infinia-blue text-left text-white">
                  <th className="px-5 py-4">Produit</th><th className="px-5 py-4">Dépôt minimum</th>
                  <th className="px-5 py-4">Taux annuel</th><th className="px-5 py-4">Durée</th><th className="px-5 py-4">Retraits</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.slug} className={i % 2 ? "bg-infinia-mist" : ""}>
                    <td className="px-5 py-4 font-semibold"><Link href={`/epargne/${p.slug}`} className="text-infinia-blue hover:text-infinia-orange">{p.name}</Link></td>
                    <td className="px-5 py-4">{formatFCFA(p.min_deposit)}</td>
                    <td className="px-5 py-4">{Number(p.interest_rate) ? formatRate(p.interest_rate) : "—"}</td>
                    <td className="px-5 py-4">{p.duration}</td>
                    <td className="px-5 py-4">{p.withdrawals}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">Conditions indicatives susceptibles d&apos;évoluer. Renseignez-vous en agence.</p>
        </section>
      )}
    </>
  );
}
