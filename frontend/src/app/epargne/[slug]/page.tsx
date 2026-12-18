import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PageHero from "@/components/ui/PageHero";
import { getSaving } from "@/lib/api";
import { formatFCFA, formatRate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getSaving((await params).slug);
  return p ? { title: p.name, description: p.tagline } : {};
}

export default async function SavingDetail({ params }: Props) {
  const p = await getSaving((await params).slug);
  if (!p) notFound();
  const facts = [
    ["Dépôt minimum", formatFCFA(p.min_deposit)],
    ["Taux annuel", Number(p.interest_rate) ? formatRate(p.interest_rate) : "Non rémunéré"],
    ["Durée", p.duration],
    ["Retraits", p.withdrawals],
  ];
  return (
    <>
      <PageHero eyebrow="Épargne" title={p.name} intro={p.tagline} crumbs={[{ label: "Épargne", href: "/epargne" }, { label: p.name }]} />
      <section className="container-infinia grid gap-10 py-16 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <div><h2 className="text-xl">Description</h2><p className="mt-4 leading-relaxed text-infinia-anthracite">{p.description}</p></div>
          {p.advantages.length > 0 && (
            <div>
              <h2 className="text-xl">Avantages</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.advantages.map((a) => (
                  <li key={a} className="flex gap-3 rounded-xl bg-infinia-mist p-4 text-sm"><CheckCircle2 className="shrink-0 text-infinia-cyan" size={20} aria-hidden />{a}</li>
                ))}
              </ul>
            </div>
          )}
          {p.conditions && <div><h2 className="text-xl">Conditions</h2><p className="mt-4 text-infinia-anthracite">{p.conditions}</p></div>}
          {p.target && <div><h2 className="text-xl">Pour qui ?</h2><p className="mt-4 text-infinia-anthracite">{p.target}</p></div>}
        </div>
        <aside className="card h-fit p-6 lg:sticky lg:top-32">
          <dl className="divide-y divide-slate-100 text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-semibold text-infinia-night">{v}</dd></div>
            ))}
          </dl>
          <Link href="/ouvrir-un-compte" className="btn-accent mt-6 w-full">Ouvrir ce compte</Link>
          <Link href="/contact" className="btn-outline mt-3 w-full">Être rappelé(e)</Link>
        </aside>
      </section>
    </>
  );
}
