import type { Metadata } from "next";

import CreditRequestForm from "@/components/forms/CreditRequestForm";
import PageHero from "@/components/ui/PageHero";
import { getCredits } from "@/lib/api";

export const metadata: Metadata = { title: "Demande de crédit", description: "Envoyez votre pré-demande de crédit en ligne avec vos pièces justificatives." };

type Props = { searchParams: Promise<{ produit?: string; montant?: string; duree?: string }> };

export default async function DemandeCreditPage({ searchParams }: Props) {
  const [credits, initial] = await Promise.all([getCredits(), searchParams]);
  return (
    <>
      <PageHero eyebrow="Pré-demande de crédit" title="Parlez-nous de votre projet"
        intro="Remplissez ce formulaire : un conseiller étudie votre dossier et vous rappelle rapidement."
        crumbs={[{ label: "Financements", href: "/financements" }, { label: "Demande de crédit" }]} />
      <section className="container-infinia max-w-4xl py-16">
        <CreditRequestForm products={credits} initial={initial} />
      </section>
    </>
  );
}
