from django.test import SimpleTestCase

from apps.products.simulator import simulate


class SimulatorTests(SimpleTestCase):
    def test_mensualite_constante(self):
        r = simulate(1_000_000, 12, 12)
        # Formule d'annuité : 1 000 000 × 0,01 / (1 − 1,01^−12) ≈ 88 849
        self.assertEqual(r.monthly_payment, 88_849)
        self.assertEqual(r.total_repaid, r.amount + r.total_interest)

    def test_taux_nul(self):
        r = simulate(120_000, 12, 0)
        self.assertEqual(r.monthly_payment, 10_000)
        self.assertEqual(r.total_interest, 0)

    def test_frais_et_echeancier(self):
        r = simulate(500_000, 6, 24, fees_rate=1.5, with_schedule=True)
        self.assertEqual(r.fees, 7_500)
        self.assertEqual(len(r.schedule), 6)
        self.assertEqual(r.schedule[-1]["restant_du"], 0)

    def test_entrees_invalides(self):
        with self.assertRaises(ValueError):
            simulate(0, 12, 10)
