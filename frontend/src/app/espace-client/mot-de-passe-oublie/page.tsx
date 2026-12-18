import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/forms/PasswordForms";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPage() {
  return (
    <>
      <PageHero title="Mot de passe oublié" intro="Recevez un lien de réinitialisation par e-mail."
        crumbs={[{ label: "Espace client", href: "/espace-client" }, { label: "Mot de passe oublié" }]} />
      <section className="container-infinia py-16"><ForgotPasswordForm /></section>
    </>
  );
}
