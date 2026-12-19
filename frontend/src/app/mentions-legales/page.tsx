import type { Metadata } from "next";
import Link from "next/link";

import PageHero from "@/components/ui/PageHero";
import { getSettings } from "@/lib/api";

export const metadata: Metadata = { title: "Mentions légales" };

export default async function MentionsPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero title="Mentions légales & données personnelles" crumbs={[{ label: "Mentions légales" }]} />
      <section className="container-infinia prose-infinia max-w-3xl py-16">
        <h2 className="mb-4 text-xl">Éditeur</h2>
        <p>{s?.legal_notice ?? "Infinia Finance SA – Établissement de microfinance de deuxième catégorie."}</p>
        <p>Contact : {s?.email} – {s?.phone}</p>
        <h2 id="donnees" className="mb-4 mt-10 text-xl">Protection des données personnelles</h2>
        <p>Les informations recueillies via les formulaires sont utilisées exclusivement pour traiter vos demandes
          (ouverture de compte, crédit, contact) et ne sont jamais revendues. Elles sont conservées pendant la durée
          nécessaire au traitement et aux obligations légales applicables aux établissements de microfinance.</p>
        <p>Conformément à la réglementation en vigueur au Cameroun, vous disposez d&apos;un droit d&apos;accès, de
          rectification et de suppression de vos données en écrivant à {s?.email}.</p>
        <p>Pour supprimer votre compte en ligne et les données associées, utilisez la page{" "}
          <Link href="/suppression-compte" className="font-semibold text-infinia-blue hover:text-infinia-orange">Supprimer mon compte</Link>.</p>
        <h2 className="mb-4 mt-10 text-xl">Simulations</h2>
        <p>Les résultats du simulateur sont indicatifs et ne constituent ni une offre ni un engagement de crédit.</p>
      </section>
    </>
  );
}
