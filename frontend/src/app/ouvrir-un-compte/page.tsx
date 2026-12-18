import type { Metadata } from "next";

import AccountOpeningForm from "@/components/forms/AccountOpeningForm";
import PageHero from "@/components/ui/PageHero";
import { getSavings } from "@/lib/api";

export const metadata: Metadata = { title: "Ouvrir un compte", description: "Commencez l'ouverture de votre compte Infinia en ligne en 3 étapes." };

type Props = { searchParams: Promise<{ type?: string }> };

export default async function OuvrirComptePage({ searchParams }: Props) {
  const [savings, { type }] = await Promise.all([getSavings(), searchParams]);
  return (
    <>
      <PageHero eyebrow="Ouvrir un compte" title="Votre compte en 3 étapes"
        intro="Particulier, entreprise ou junior : commencez en ligne, joignez vos pièces, finalisez en agence."
        crumbs={[{ label: "Ouvrir un compte" }]} />
      <section className="container-infinia max-w-4xl py-16">
        <AccountOpeningForm savings={savings} defaultType={["particulier", "entreprise", "junior"].includes(type ?? "") ? type : "particulier"} />
      </section>
    </>
  );
}
