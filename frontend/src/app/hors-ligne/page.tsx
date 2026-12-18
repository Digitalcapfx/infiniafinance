import { CloudOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import OfflinePages from "@/components/layout/OfflinePages";

export const metadata: Metadata = { title: "Hors ligne", robots: { index: false } };

/** Page affichée par le service worker quand une page demandée n'est pas disponible sans connexion. */
export default function OfflinePage() {
  return (
    <section className="container-infinia py-14 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-infinia-cyan text-white">
          <CloudOff size={28} aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl sm:text-3xl">Vous êtes hors ligne</h1>
        <div className="filet mt-5" aria-hidden />
        <p className="mt-5 text-infinia-anthracite">
          Cette page n&apos;a pas encore été enregistrée sur votre téléphone. Les pages ci-dessous restent
          consultables sans connexion, et le simulateur de crédit fonctionne aussi hors ligne.
        </p>
        <div className="mt-8"><OfflinePages /></div>
        <p className="mt-8 text-sm text-infinia-anthracite">
          Vos messages de contact et inscriptions à la newsletter faits hors ligne sont envoyés automatiquement
          dès le retour de la connexion. Pour ouvrir un compte ou demander un crédit, une connexion est nécessaire
          afin de transmettre vos pièces en toute sécurité.
        </p>
        <Link href="/" className="btn-primary mt-8">Revenir à l&apos;accueil</Link>
      </div>
    </section>
  );
}
