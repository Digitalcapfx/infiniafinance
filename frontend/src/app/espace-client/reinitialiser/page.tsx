import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/forms/PasswordForms";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

export default function ResetPage() {
  return (
    <>
      <PageHero title="Définir un nouveau mot de passe" crumbs={[{ label: "Espace client", href: "/espace-client" }, { label: "Réinitialisation" }]} />
      <section className="container-infinia py-16"><Suspense><ResetPasswordForm /></Suspense></section>
    </>
  );
}
