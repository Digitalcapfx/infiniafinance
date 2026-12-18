import { CheckCircle2, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import Simulator from "@/components/forms/Simulator";
import PageHero from "@/components/ui/PageHero";
import { getCredit } from "@/lib/api";
import { formatFCFA, formatRate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getCredit((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function CreditDetail({ params }: Props) {
  const p = await getCredit((await params).slug);
  if (!p) notFound();
  const facts = [
    ["Montant", `${formatFCFA(p.min_amount)} – ${formatFCFA(p.max_amount)}`],
    ["Durée", `${p.min_duration} à ${p.max_duration} mois`],
    ["Taux indicatif", `${formatRate(p.interest_rate)} / an`],
    ["Frais de dossier", formatRate(p.fees_rate)],
  ];
  return (
    <>
      <PageHero eyebrow="Financement" title={p.name} intro={p.tagline}
        crumbs={[{ label: "Financements", href: "/financements" }, { label: p.name }]} />
      <section className="container-infinia grid gap-10 py-16 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div><h2 className="text-xl">Description</h2><p className="mt-4 leading-relaxed text-infinia-anthracite">{p.description}</p>
            {p.target && <p className="mt-3 text-sm"><strong>Pour :</strong> {p.target}</p>}</div>
          {p.advantages.length > 0 && (
            <div><h2 className="text-xl">Avantages</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.advantages.map((a) => (
                  <li key={a} className="flex gap-3 rounded-xl bg-infinia-mist p-4 text-sm"><CheckCircle2 className="shrink-0 text-infinia-cyan" size={20} aria-hidden />{a}</li>
                ))}
              </ul></div>
          )}
          <div className="grid gap-6 md:grid-cols-2">
            <div><h2 className="text-lg">Éligibilité</h2><p className="mt-3 text-sm text-infinia-anthracite">{p.eligibility}</p></div>
            <div><h2 className="text-lg">Garanties</h2><p className="mt-3 text-sm text-infinia-anthracite">{p.guarantees}</p></div>
          </div>
          {p.required_documents.length > 0 && (
            <div><h2 className="text-lg">Pièces à fournir</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {p.required_documents.map((d) => <li key={d} className="flex gap-2"><FileText size={18} className="text-infinia-orange" aria-hidden />{d}</li>)}
              </ul></div>
          )}
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-32">
          <dl className="divide-y divide-slate-100 text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
          <Link href={`/demande-credit?produit=${p.slug}`} className="btn-accent mt-6 w-full">Faire une pré-demande</Link>
        </aside>
      </section>
      <section className="container-infinia">
        <h2 className="mb-6 text-xl">Simuler ce crédit</h2>
        <Simulator products={[p]} initialSlug={p.slug} compact />
      </section>
    </>
  );
}
