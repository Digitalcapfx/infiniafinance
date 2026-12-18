import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function SuccessCard({ reference, title }: { reference: string; title: string }) {
  return (
    <div className="card mx-auto max-w-xl p-10 text-center">
      <CheckCircle2 size={56} className="mx-auto text-infinia-cyan" aria-hidden />
      <h2 className="mt-5 text-2xl">{title}</h2>
      <p className="mt-4 text-infinia-anthracite">Votre référence de suivi :</p>
      <p className="mt-2 inline-block rounded-xl bg-infinia-mist px-5 py-3 font-display text-xl tracking-wider text-infinia-blue">
        {reference}
      </p>
      <p className="mt-5 text-sm text-infinia-anthracite">
        Conservez-la précieusement. Un conseiller vous contacte sous 48 h ouvrées.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/suivi-demande" className="btn-primary">Suivre ma demande</Link>
        <Link href="/" className="btn-outline">Retour à l&apos;accueil</Link>
      </div>
    </div>
  );
}
