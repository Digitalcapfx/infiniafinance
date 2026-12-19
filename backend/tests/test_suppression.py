"""Demande de suppression de compte : formulaire public, espace client et effacement dans le back-office."""
import io

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.accounts.models import DeletionRequest, User
from apps.accounts.services import erase_personal_data
from apps.contact.models import ContactMessage
from apps.core.models import AuditLog, NewsletterSubscriber, Notification
from apps.demandes.models import CreditRequest, RequestDocument, Status
from apps.products.models import CreditProduct


@override_settings(MEDIA_ROOT="/tmp/infinia-tests-media")
class SuppressionTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_demo", stdout=io.StringIO())

    def setUp(self):
        self.api = APIClient()
        self.admin = User.objects.create_superuser("chef@infinia-finance.cm", "Mot-de-passe-solide-1")
        self.client_user = User.objects.create_user("awa@example.com", "Mot-de-passe-solide-2", first_name="Awa")
        produit = CreditProduct.objects.first()

        def credit(statut, **kw):
            return CreditRequest.objects.create(first_name="Awa", last_name="Mbarga", phone="699000000", city="Douala",
                                                product=produit, amount=500_000, duration=12, status=statut, **kw)
        self.a_supprimer = credit(Status.SOUMISE, user=self.client_user)
        self.par_email = credit(Status.REJETEE, email="AWA@example.com")
        self.validee = credit(Status.VALIDEE, user=self.client_user)
        RequestDocument.objects.create(credit_request=self.a_supprimer, label="CNI",
                                       file=SimpleUploadedFile("cni.pdf", b"%PDF-1.4 test", "application/pdf"))
        self.autre = credit(Status.SOUMISE, email="autre@example.com")
        ContactMessage.objects.create(full_name="Awa", email="awa@example.com", phone="699000000", message="Bonjour test")
        NewsletterSubscriber.objects.create(email="awa@example.com")
        Notification.objects.create(user=self.client_user, title="t", message="m")

    def test_formulaire_public(self):
        r = self.api.post("/api/auth/suppression/", {"full_name": "Awa Mbarga", "email": "awa@example.com"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertTrue(r.data["reference"].startswith("SUP-"))
        d = DeletionRequest.objects.get(reference=r.data["reference"])
        self.assertFalse(d.from_account)
        self.assertIsNone(d.user)

    def test_formulaire_exige_un_contact(self):
        r = self.api.post("/api/auth/suppression/", {"full_name": "Sans contact"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_depuis_espace_client(self):
        self.api.force_authenticate(self.client_user)
        r = self.api.post("/api/auth/suppression/", {"full_name": "", "reason": "Je n'utilise plus le service"},
                          format="json")
        self.assertEqual(r.status_code, 201, r.data)
        d = DeletionRequest.objects.get(reference=r.data["reference"])
        self.assertTrue(d.from_account)
        self.assertEqual(d.user, self.client_user)
        self.assertEqual(d.email, "awa@example.com")

    def test_effacement(self):
        d = DeletionRequest.objects.create(full_name="Awa", email="awa@example.com", user=self.client_user,
                                           status=DeletionRequest.Status.EN_COURS)
        chemin = RequestDocument.objects.get(credit_request=self.a_supprimer).file.path
        bilan = erase_personal_data(d, self.admin)
        self.assertEqual(bilan["compte_en_ligne"], 1)
        self.assertEqual(bilan["demandes_supprimees"], 2)
        self.assertEqual(bilan["pieces_supprimees"], 1)
        self.assertEqual(bilan["demandes_conservees"], [self.validee.reference])
        self.assertFalse(User.objects.filter(email="awa@example.com").exists())
        self.assertFalse(CreditRequest.objects.filter(pk__in=[self.a_supprimer.pk, self.par_email.pk]).exists())
        self.validee.refresh_from_db()
        self.assertIsNone(self.validee.user)          # dossier validé conservé, détaché du compte
        self.assertTrue(CreditRequest.objects.filter(pk=self.autre.pk).exists())  # autre client intact
        self.assertFalse(ContactMessage.objects.filter(email="awa@example.com").exists())
        self.assertFalse(NewsletterSubscriber.objects.filter(email="awa@example.com").exists())
        self.assertFalse(Notification.objects.exists())
        import os
        self.assertFalse(os.path.exists(chemin))       # fichier de la pièce effacé du disque
        d.refresh_from_db()
        self.assertEqual(d.status, DeletionRequest.Status.TRAITEE)
        self.assertTrue(AuditLog.objects.filter(action="suppression_donnees_client", target=d.reference).exists())

    def test_effacement_exige_verification(self):
        d = DeletionRequest.objects.create(full_name="Awa", email="awa@example.com")
        with self.assertRaises(ValueError):
            erase_personal_data(d, self.admin)
        self.assertTrue(User.objects.filter(email="awa@example.com").exists())

    def test_compte_du_personnel_protege(self):
        d = DeletionRequest.objects.create(full_name="Chef", email="chef@infinia-finance.cm",
                                           status=DeletionRequest.Status.EN_COURS)
        with self.assertRaises(ValueError):
            erase_personal_data(d, self.admin)
        self.assertTrue(User.objects.filter(email="chef@infinia-finance.cm").exists())

    def test_back_office_confirmation_puis_suppression(self):
        d = DeletionRequest.objects.create(full_name="Awa", email="awa@example.com",
                                           status=DeletionRequest.Status.EN_COURS)
        self.client.force_login(self.admin)
        url = "/backoffice_infinia/accounts/deletionrequest/"
        self.assertEqual(self.client.get(url).status_code, 200)
        r = self.client.post(url, {"action": "supprimer_donnees", "_selected_action": [d.pk]})
        self.assertContains(r, "Oui, supprimer définitivement")
        self.assertTrue(User.objects.filter(email="awa@example.com").exists())  # rien avant confirmation
        self.client.post(url, {"action": "supprimer_donnees", "_selected_action": [d.pk], "confirmer": "oui"})
        self.assertFalse(User.objects.filter(email="awa@example.com").exists())
        self.assertEqual(self.client.get(f"{url}{d.pk}/change/").status_code, 200)
