import type { Metadata } from "next";

import LoginForm from "@/components/forms/LoginForm";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Espace client", robots: { index: false } };

export default function EspaceClientPage() {
  return (
    <>
      <PageHero eyebrow="Espace client" title="Accédez à votre espace sécurisé"
        intro="Suivez vos demandes, recevez vos notifications et gérez votre profil." crumbs={[{ label: "Espace client" }]} />
      <section className="container-infinia py-16"><LoginForm /></section>
    </>
  );
}
