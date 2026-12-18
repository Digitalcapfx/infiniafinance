"use client";

import { ArrowRight, Briefcase, Building2, Calculator, GraduationCap, Lightbulb, Sprout, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import ProductIcon from "@/components/ui/ProductIcon";
import { formatFCFA, formatRate } from "@/lib/format";
import type { CreditProduct, SavingsProduct } from "@/lib/types";

import { METIERS, type Metier } from "@/lib/metiers";

const ICONES: Record<NonNullable<Metier["icone"]>, LucideIcon> = {
  briefcase: Briefcase, sprout: Sprout, building: Building2, graduation: GraduationCap,
};

/** Tuiles « Je suis… » + solutions adaptées au métier choisi (page d'accueil). */
export default function MetierPicker({ savings, credits, variant = "full" }: {
  savings: SavingsProduct[]; credits: CreditProduct[]; variant?: "full" | "compact";
}) {
  const [choix, setChoix] = useState<string | null>(null);
  const panneau = useRef<HTMLDivElement>(null);
  const metier = METIERS.find((m) => m.id === choix);

  useEffect(() => {
    if (choix) panneau.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [choix]);

  const compact = variant === "compact";
  const ep = metier ? metier.epargne.map((s) => savings.find((p) => p.slug === s)).filter((p): p is SavingsProduct => !!p) : [];
  const cr = metier ? metier.credits.map((s) => credits.find((p) => p.slug === s)).filter((p): p is CreditProduct => !!p) : [];

  return (
    <div>
      <div role="radiogroup" aria-label="Votre activité"
        className={compact
          ? "rail gap-3 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9"
          : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9"}>
        {METIERS.map((m, i) => {
          const actif = m.id === choix;
          const Icone = m.icone ? ICONES[m.icone] : null;
          return (
            <button key={m.id} type="button" role="radio" aria-checked={actif} onClick={() => setChoix(actif ? null : m.id)}
              className={`group relative overflow-hidden rounded-2xl text-left transition focus-visible:outline-3 focus-visible:outline-infinia-cyan ${compact ? "rail-item !basis-[42%] h-36 sm:h-40" : `h-40 sm:h-48 ${i === METIERS.length - 1 ? "col-span-2 sm:col-span-1" : ""}`} ${actif ? "ring-4 ring-infinia-orange" : "ring-1 ring-slate-200 hover:ring-infinia-cyan"}`}>
              {m.photo ? (
                <>
                  <Image src={m.photo} alt="" fill sizes="(max-width: 640px) 50vw, 20vw" style={{ objectPosition: m.position }}
                    className="object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-infinia-night/85 via-infinia-night/20 to-transparent" aria-hidden />
                </>
              ) : (
                <span className="absolute inset-0 flex items-start justify-end bg-gradient-to-br from-infinia-blue to-infinia-night p-4" aria-hidden>
                  {Icone && <Icone size={38} className="text-infinia-cyan" />}
                </span>
              )}
              <span className="absolute inset-x-3 bottom-3 text-sm font-semibold leading-tight text-white">{m.label}</span>
              {actif && <span className="absolute left-3 top-3 rounded-full bg-infinia-orange px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Choisi</span>}
            </button>
          );
        })}
      </div>

      <div ref={panneau} aria-live="polite">
        {metier && (
          <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-xl">
            <div className="grid gap-0 lg:grid-cols-[1fr_2fr]">
              <div className="bg-infinia-mist p-6 sm:p-8">
                <p className="eyebrow">Pour vous, {metier.label.toLowerCase()}</p>
                <p className="mt-3 font-display text-xl leading-snug text-infinia-blue">{metier.accroche}</p>
                <p className="mt-5 flex gap-2 rounded-xl bg-white p-3 text-sm text-infinia-anthracite">
                  <Lightbulb size={18} className="mt-0.5 shrink-0 text-infinia-orange" aria-hidden /> {metier.conseil}
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <Link href={cr[0] ? `/demande-credit?produit=${cr[0].slug}` : "/demande-credit"} className="btn-accent w-full">
                    Faire ma pré-demande <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link href="/simulateur" className="btn-outline w-full">
                    <Calculator size={18} aria-hidden /> Simuler
                  </Link>
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="font-sans text-xs font-bold uppercase tracking-[0.25em] text-infinia-blue">Pour financer</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {cr.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/financements/${p.slug}`} className="card flex h-full items-start gap-4 p-4 transition hover:border-infinia-cyan">
                        <ProductIcon name={p.icon} size={22} />
                        <span>
                          <span className="block font-semibold text-infinia-night">{p.name}</span>
                          <span className="mt-1 block text-xs text-slate-500">
                            {formatFCFA(p.min_amount)} à {formatFCFA(p.max_amount)} · {formatRate(p.interest_rate)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <h3 className="mt-6 font-sans text-xs font-bold uppercase tracking-[0.25em] text-infinia-blue">Pour épargner</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {ep.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/epargne/${p.slug}`} className="card flex h-full items-start gap-4 p-4 transition hover:border-infinia-cyan">
                        <ProductIcon name={p.icon} size={22} />
                        <span>
                          <span className="block font-semibold text-infinia-night">{p.name}</span>
                          <span className="mt-1 block text-xs text-slate-500">Dès {formatFCFA(p.min_deposit)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
