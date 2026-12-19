import { Archive, Clock, ShieldCheck, Trash2 } from "lucide-react";
import type { Metadata } from "next";

import DeletionRequestForm from "@/components/forms/DeletionRequestForm";
import PageHero from "@/components/ui/PageHero";
import { getSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Supprimer mon compte",
  description: "Demander la suppression de votre compte en ligne Infinia Finance et des données associées.",
};

const SUPPRIME = [
  "votre compte en ligne (espace client) et vos notifications ;",
  "vos pré-demandes d'ouverture de compte et de crédit non abouties, avec leurs pièces justificatives ;",
  "vos messages envoyés via le formulaire de contact ;",
  "votre inscription à la newsletter.",
];

export default async function SuppressionComptePage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Données personnelles" title="Supprimer mon compte et mes données"
        intro="Vous pouvez demander à tout moment la suppression de votre compte en ligne et des données qui y sont associées."
        crumbs={[{ label: "Supprimer mon compte" }]} />
      <section className="container-infinia grid gap-10 py-16 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg"><Trash2 size={18} className="text-infinia-orange" aria-hidden /> Ce qui est supprimé</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-infinia-anthracite">
              {SUPPRIME.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg"><Archive size={18} className="text-infinia-blue" aria-hidden /> Ce qui est conservé</h2>
            <p className="mt-3 text-sm text-infinia-anthracite">
              En tant qu&apos;établissement de microfinance, Infinia Finance SA doit conserver certaines informations
              pendant la durée fixée par la réglementation (relation client, crédits accordés, lutte contre le
              blanchiment) : les dossiers déjà validés ou débloqués, et vos comptes ou crédits ouverts en agence. Ils sont
              détachés de votre compte en ligne et ne servent plus qu&apos;à ces obligations. Votre demande de suppression
              est également gardée comme preuve de son traitement.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg"><Clock size={18} className="text-infinia-cyan" aria-hidden /> Comment ça se passe</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-infinia-anthracite">
              <li>Vous envoyez la demande avec le formulaire et recevez une référence.</li>
              <li>Si vous n&apos;étiez pas connecté(e), notre service client vérifie votre identité (il peut vous appeler).</li>
              <li>Vos données sont supprimées et vous recevez une confirmation par e-mail.</li>
            </ol>
          </div>
          <p className="flex items-start gap-2 text-sm text-infinia-anthracite">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-infinia-blue" aria-hidden />
            <span>Vous pouvez aussi écrire à {s?.email ?? "notre service client"} ou vous rendre en agence.</span>
          </p>
        </div>
        <div className="lg:col-span-3"><DeletionRequestForm /></div>
      </section>
    </>
  );
}
