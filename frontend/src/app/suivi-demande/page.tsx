import type { Metadata } from "next";

import TrackingForm from "@/components/forms/TrackingForm";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Suivre ma demande" };

export default function SuiviPage() {
  return (
    <>
      <PageHero eyebrow="Suivi" title="Où en est ma demande ?"
        intro="Saisissez la référence reçue lors de votre demande et le numéro de téléphone indiqué."
        crumbs={[{ label: "Suivre ma demande" }]} />
      <section className="container-infinia py-16"><TrackingForm /></section>
    </>
  );
}
