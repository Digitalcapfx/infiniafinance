import io

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.demandes.models import CreditRequest, Status
from apps.demandes.services import change_status


class ApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_demo", stdout=io.StringIO())

    def setUp(self):
        self.api = APIClient()

    def test_accueil(self):
        r = self.api.get("/api/accueil/")
        self.assertEqual(r.status_code, 200)
        self.assertGreater(len(r.data["credits"]), 0)
        self.assertEqual(len(r.data["key_figures"]), 4)

    def test_simulateur_avec_produit(self):
        r = self.api.post("/api/simulateur/", {"amount": 300_000, "duration": 6, "product": "credit-petit-commerce"},
                          format="json")
        self.assertEqual(r.status_code, 200)
        self.assertIn("disclaimer", r.data)

    def test_simulateur_hors_limites(self):
        r = self.api.post("/api/simulateur/", {"amount": 90_000_000, "duration": 6, "product": "credit-petit-commerce"},
                          format="json")
        self.assertEqual(r.status_code, 400)

    def _credit_payload(self, **extra):
        return {"product": "credit-petit-commerce", "amount": 200000, "duration": 6, "purpose": "Achat de tissus",
                "first_name": "Awa", "last_name": "Ngo", "phone": "699000111", "city": "Douala",
                "activity": "Couturière", "consent": True, **extra}

    def test_pre_demande_credit_et_suivi(self):
        pdf = SimpleUploadedFile("cni.pdf", b"%PDF-1.4 test", content_type="application/pdf")
        r = self.api.post("/api/demandes/credit/", self._credit_payload(documents=[pdf]), format="multipart")
        self.assertEqual(r.status_code, 201, r.data)
        ref = r.data["reference"]
        self.assertTrue(ref.startswith("CRD-"))
        self.assertEqual(CreditRequest.objects.get(reference=ref).documents.count(), 1)

        r = self.api.post("/api/demandes/suivi/", {"reference": ref, "phone": "699 000 111"}, format="json")
        self.assertEqual(r.status_code, 200)
        r = self.api.post("/api/demandes/suivi/", {"reference": ref, "phone": "600000000"}, format="json")
        self.assertEqual(r.status_code, 404)

    def test_upload_malveillant_refuse(self):
        fake = SimpleUploadedFile("cni.pdf", b"MZ\x90\x00 executable", content_type="application/pdf")
        r = self.api.post("/api/demandes/credit/", self._credit_payload(documents=[fake]), format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_consentement_obligatoire(self):
        r = self.api.post("/api/demandes/credit/", self._credit_payload(consent=False), format="multipart")
        self.assertEqual(r.status_code, 400)

    def test_workflow_transitions(self):
        r = self.api.post("/api/demandes/credit/", self._credit_payload(), format="multipart")
        obj = CreditRequest.objects.get(reference=r.data["reference"])
        agent = User.objects.create_user("a@x.cm", "MotDePasse!2026", role="agent")
        with self.assertRaises(ValueError):
            change_status(obj, Status.VALIDEE, agent)  # saut d'étape interdit
        change_status(obj, Status.EN_ETUDE, agent)
        self.assertEqual(obj.history.count(), 2)

    def test_espace_client_protege(self):
        self.assertEqual(self.api.get("/api/demandes/mes-demandes/").status_code, 401)
        self.api.post("/api/auth/register/", {"email": "client@x.cm", "password": "Couture!2026x",
                                              "first_name": "Awa", "last_name": "Ngo"}, format="json")
        tok = self.api.post("/api/auth/login/", {"email": "client@x.cm", "password": "Couture!2026x"}, format="json")
        self.assertEqual(tok.status_code, 200)
        self.api.credentials(HTTP_AUTHORIZATION=f"Bearer {tok.data['access']}")
        self.assertEqual(self.api.get("/api/demandes/mes-demandes/").status_code, 200)
        self.assertEqual(self.api.get("/api/auth/me/").data["role"], "client")
