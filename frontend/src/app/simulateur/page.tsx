import type { Metadata } from "next";

import Simulator from "@/components/forms/Simulator";
import PageHero from "@/components/ui/PageHero";
import { getCredits } from "@/lib/api";

export const metadata: Metadata = {
  title: "Simulateur de crédit",
  description: "Calculez votre mensualité et le coût total de votre crédit en quelques secondes.",
};

export default async function SimulateurPage() {
  const credits = await getCredits();
  return (
    <>
      <PageHero eyebrow="Simulateur" title="Simulez votre crédit"
        intro="Choisissez un produit, ajustez le montant et la durée : obtenez une estimation de vos mensualités et le tableau d'amortissement."
        crumbs={[{ label: "Simulateur de crédit" }]} />
      <section className="container-infinia py-16">
        <Simulator products={credits} />
      </section>
    </>
  );
}
