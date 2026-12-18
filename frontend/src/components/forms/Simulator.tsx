"use client";

import { Calculator } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ApiError, clientFetch, fieldErrors } from "@/lib/api";
import { formatFCFA } from "@/lib/format";
import { simulateLocal } from "@/lib/simulator";
import type { CreditProduct, Simulation } from "@/lib/types";

/**
 * Simulateur de crédit (CDC §4.4). Le calcul fait foi côté serveur (/api/simulateur/).
 * Un aperçu instantané est calculé localement avec la même formule d'annuité ; hors connexion,
 * le calcul complet est fait sur l'appareil (lib/simulator.ts) pour que l'outil reste utilisable.
 */
function preview(amount: number, months: number, rate: number) {
  const t = rate / 100 / 12;
  if (!amount || !months) return 0;
  return Math.round(t === 0 ? amount / months : (amount * t) / (1 - Math.pow(1 + t, -months)));
}

export default function Simulator({ products, compact = false, initialSlug }: {
  products: CreditProduct[]; compact?: boolean; initialSlug?: string;
}) {
  const [slug, setSlug] = useState(initialSlug ?? products[0]?.slug ?? "");
  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const [amount, setAmount] = useState(500_000);
  const [duration, setDuration] = useState(12);
  const [rate, setRate] = useState(product ? Number(product.interest_rate) : 18);
  const [result, setResult] = useState<Simulation | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!product) return;
    setRate(Number(product.interest_rate));
    setAmount((a) => Math.min(Math.max(a, product.min_amount), product.max_amount));
    setDuration((d) => Math.min(Math.max(d, product.min_duration), product.max_duration));
    setResult(null);
  }, [product]);

  const min = product?.min_amount ?? 50_000;
  const max = product?.max_amount ?? 10_000_000;
  const dMin = product?.min_duration ?? 3;
  const dMax = product?.max_duration ?? 60;

  const [offline, setOffline] = useState(false);

  const runLocal = () => {
    setResult(simulateLocal(amount, duration, rate, product ? Number(product.fees_rate) : 0, !compact));
    setOffline(true);
  };

  const run = async () => {
    setLoading(true);
    setError("");
    setOffline(false);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      runLocal();
      setLoading(false);
      return;
    }
    try {
      const body = product
        ? { amount, duration, product: product.slug, with_schedule: !compact }
        : { amount, duration, annual_rate: rate, with_schedule: !compact };
      setResult(await clientFetch<Simulation>("/simulateur/", { method: "POST", body: JSON.stringify(body) }));
    } catch (e) {
      // Réseau indisponible : on calcule sur l'appareil plutôt que d'afficher une erreur.
      if (e instanceof ApiError) setError(Object.values(fieldErrors(e))[0]);
      else runLocal();
    } finally {
      setLoading(false);
    }
  };

  const monthly = result?.monthly_payment ?? preview(amount, duration, rate);

  return (
    <div className="card grid overflow-hidden lg:grid-cols-5">
      <div className="space-y-6 p-6 sm:p-8 lg:col-span-3">
        {products.length > 0 && (
          <div>
            <label htmlFor="sim-produit" className="field-label">Type de crédit</label>
            <select id="sim-produit" className="field-input" value={slug} onChange={(e) => setSlug(e.target.value)}>
              {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="sim-montant" className="field-label">Montant souhaité</label>
            <span className="font-semibold text-infinia-blue">{formatFCFA(amount)}</span>
          </div>
          <input id="sim-montant" type="range" min={min} max={max} step={min >= 500_000 ? 100_000 : 10_000}
            value={amount} onChange={(e) => { setAmount(+e.target.value); setResult(null); }}
            className="h-10 w-full cursor-pointer accent-infinia-orange" />
          <div className="flex justify-between text-xs text-slate-500"><span>{formatFCFA(min)}</span><span>{formatFCFA(max)}</span></div>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="sim-duree" className="field-label">Durée de remboursement</label>
            <span className="font-semibold text-infinia-blue">{duration} mois</span>
          </div>
          <input id="sim-duree" type="range" min={dMin} max={dMax} value={duration}
            onChange={(e) => { setDuration(+e.target.value); setResult(null); }}
            className="h-10 w-full cursor-pointer accent-infinia-orange" />
          <div className="flex justify-between text-xs text-slate-500"><span>{dMin} mois</span><span>{dMax} mois</span></div>
        </div>
        <div>
          <label htmlFor="sim-taux" className="field-label">Taux annuel indicatif (%)</label>
          <input id="sim-taux" type="number" step="0.5" min={0} max={60} value={rate} disabled={!!product}
            onChange={(e) => { setRate(+e.target.value); setResult(null); }} className="field-input max-w-40" />
          {product && <p className="mt-1 text-xs text-slate-500">Taux indicatif du produit sélectionné.</p>}
        </div>
        <button type="button" onClick={run} disabled={loading} className="btn-primary">
          <Calculator size={18} aria-hidden /> {loading ? "Calcul…" : "Calculer"}
        </button>
        {error && <p className="field-error">{error}</p>}
      </div>

      <div className="flex flex-col justify-between bg-infinia-blue p-6 text-white sm:p-8 lg:col-span-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-infinia-cyan">Votre mensualité estimée</p>
          <p className="mt-3 font-display text-3xl sm:text-4xl">{formatFCFA(monthly)}</p>
          {offline && result && (
            <p className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">Calcul hors ligne</p>
          )}
          {result && (
            <dl className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between border-b border-white/15 pb-2"><dt>Intérêts</dt><dd>{formatFCFA(result.total_interest)}</dd></div>
              <div className="flex justify-between border-b border-white/15 pb-2"><dt>Frais de dossier</dt><dd>{formatFCFA(result.fees)}</dd></div>
              <div className="flex justify-between border-b border-white/15 pb-2"><dt>Coût total du crédit</dt><dd className="font-semibold">{formatFCFA(result.total_cost)}</dd></div>
              <div className="flex justify-between"><dt>Total remboursé</dt><dd>{formatFCFA(result.total_repaid)}</dd></div>
            </dl>
          )}
        </div>
        <div className="mt-8">
          <Link href={`/demande-credit?produit=${slug}&montant=${amount}&duree=${duration}`} className="btn-accent w-full">
            Faire ma demande de crédit
          </Link>
          <p className="mt-4 text-[11px] leading-relaxed text-white/75">
            {result?.disclaimer ??
              "Simulation à titre indicatif, sans valeur contractuelle. Les conditions définitives dépendent de l'étude de votre dossier."}
          </p>
        </div>
      </div>

      {!compact && result && result.schedule.length > 0 && (
        <div className="overflow-x-auto border-t border-slate-100 p-6 lg:col-span-5">
          <h3 className="mb-4 text-lg">Tableau d&apos;amortissement estimatif</h3>
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-infinia-mist text-left text-infinia-blue">
                <th className="px-3 py-2">Mois</th><th className="px-3 py-2">Mensualité</th>
                <th className="px-3 py-2">Intérêts</th><th className="px-3 py-2">Capital</th><th className="px-3 py-2">Restant dû</th>
              </tr>
            </thead>
            <tbody>
              {result.schedule.map((r) => (
                <tr key={r.mois} className="border-b border-slate-100">
                  <td className="px-3 py-2">{r.mois}</td><td className="px-3 py-2">{formatFCFA(r.mensualite)}</td>
                  <td className="px-3 py-2">{formatFCFA(r.interets)}</td><td className="px-3 py-2">{formatFCFA(r.capital)}</td>
                  <td className="px-3 py-2">{formatFCFA(r.restant_du)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
