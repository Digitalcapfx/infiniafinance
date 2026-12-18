/**
 * Copie locale du calcul du simulateur (backend/apps/products/simulator.py).
 * Sert hors connexion : mêmes règles (annuité constante, arrondi au franc CFA).
 * Toute modification de la formule côté serveur doit être reportée ici.
 */
import type { Simulation } from "./types";

export const OFFLINE_DISCLAIMER =
  "Calcul effectué hors ligne sur votre appareil, à titre indicatif et sans valeur contractuelle. " +
  "Le taux, les frais et l'octroi du crédit restent soumis à l'étude du dossier.";

/** Arrondi « demi vers le haut » comme Decimal.ROUND_HALF_UP (montants positifs). */
const fcfa = (v: number) => Math.sign(v) * Math.round(Math.abs(v) + 1e-9);

export function simulateLocal(amount: number, duration: number, annualRate: number,
  feesRate = 0, withSchedule = false): Simulation {
  const t = annualRate / 100 / 12;
  const payment = t === 0 ? amount / duration : (amount * t) / (1 - Math.pow(1 + t, -duration));
  const schedule: Simulation["schedule"] = [];
  let remaining = amount;
  for (let mois = 1; mois <= duration; mois++) {
    const interest = remaining * t;
    const principal = payment - interest;
    remaining = Math.max(remaining - principal, 0);
    if (withSchedule) {
      schedule.push({ mois, mensualite: fcfa(payment), interets: fcfa(interest), capital: fcfa(principal), restant_du: fcfa(remaining) });
    }
  }
  const totalInterest = fcfa(payment * duration - amount);
  const fees = fcfa((amount * feesRate) / 100);
  return {
    amount, duration, annual_rate: annualRate, monthly_payment: fcfa(payment),
    total_interest: totalInterest, fees, total_cost: totalInterest + fees,
    total_repaid: amount + totalInterest, schedule, disclaimer: OFFLINE_DISCLAIMER,
  };
}
