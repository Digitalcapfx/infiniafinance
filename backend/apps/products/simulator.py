"""Règles de calcul du simulateur de crédit (CDC §4.4).

Méthode : amortissement à mensualités constantes.
    M = C × t / (1 − (1 + t)^−n)   avec t = taux annuel / 12, n = nombre de mois.
Les montants sont arrondis au franc CFA. Les résultats sont ESTIMATIFS et ne
constituent pas une offre de crédit.
"""
from dataclasses import dataclass, field
from decimal import ROUND_HALF_UP, Decimal

DISCLAIMER = ("Simulation à titre indicatif, sans valeur contractuelle. Le taux, les frais et "
              "l'octroi du crédit restent soumis à l'étude du dossier et aux conditions en vigueur.")


def _fcfa(value: Decimal) -> int:
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


@dataclass
class SimulationResult:
    amount: int
    duration: int
    annual_rate: float
    monthly_payment: int
    total_interest: int
    fees: int
    total_cost: int
    total_repaid: int
    schedule: list = field(default_factory=list)
    disclaimer: str = DISCLAIMER


def simulate(amount: int, duration: int, annual_rate: float, fees_rate: float = 0.0,
             with_schedule: bool = False) -> SimulationResult:
    if amount <= 0 or duration <= 0:
        raise ValueError("Le montant et la durée doivent être positifs.")
    if annual_rate < 0:
        raise ValueError("Le taux ne peut pas être négatif.")

    capital = Decimal(amount)
    t = Decimal(str(annual_rate)) / Decimal(100) / Decimal(12)
    if t == 0:
        payment = capital / duration
    else:
        payment = capital * t / (1 - (1 + t) ** -duration)

    schedule, remaining = [], capital
    for month in range(1, duration + 1):
        interest = remaining * t
        principal = payment - interest
        remaining = max(remaining - principal, Decimal(0))
        if with_schedule:
            schedule.append({"mois": month, "mensualite": _fcfa(payment), "interets": _fcfa(interest),
                             "capital": _fcfa(principal), "restant_du": _fcfa(remaining)})

    monthly = _fcfa(payment)
    total_interest = _fcfa(payment * duration - capital)
    fees = _fcfa(capital * Decimal(str(fees_rate)) / 100)
    return SimulationResult(
        amount=amount, duration=duration, annual_rate=float(annual_rate), monthly_payment=monthly,
        total_interest=total_interest, fees=fees, total_cost=total_interest + fees,
        total_repaid=amount + total_interest, schedule=schedule)
