"""Demandes en ligne : ouverture de compte (CDC §4.5) et pré-demande de crédit (§4.3).

Workflow d'examen par un agent habilité :
    soumise → en_etude → accord_principe → validee/debloquee
                       ↘ incomplete (pièces manquantes) ↗
                       ↘ rejetee
"""
import secrets

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.core.models import TimeStampedModel
from apps.core.validators import validate_document


class Status(models.TextChoices):
    SOUMISE = "soumise", "Dossier déposé"
    INCOMPLETE = "incomplete", "Pièces complémentaires demandées"
    EN_ETUDE = "en_etude", "En cours d'étude"
    ACCORD = "accord_principe", "Accord de principe"
    VALIDEE = "validee", "Validée / débloquée"
    REJETEE = "rejetee", "Rejetée"


TRANSITIONS = {
    Status.SOUMISE: [Status.EN_ETUDE, Status.INCOMPLETE, Status.REJETEE],
    Status.INCOMPLETE: [Status.EN_ETUDE, Status.REJETEE],
    Status.EN_ETUDE: [Status.ACCORD, Status.INCOMPLETE, Status.REJETEE],
    Status.ACCORD: [Status.VALIDEE, Status.REJETEE],
    Status.VALIDEE: [],
    Status.REJETEE: [],
}


class BaseRequest(TimeStampedModel):
    PREFIX = "DEM"

    reference = models.CharField("référence", max_length=20, unique=True, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                             related_name="%(class)s_set", verbose_name="compte client")
    status = models.CharField("statut", max_length=20, choices=Status.choices, default=Status.SOUMISE, db_index=True)
    assigned_agent = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                                       related_name="+", verbose_name="agent en charge",
                                       limit_choices_to={"role__in": ["agent", "admin"]})
    agent_notes = models.TextField("notes internes", blank=True)
    client_message = models.TextField("message au client", blank=True)

    # Identité du demandeur
    first_name = models.CharField("prénom", max_length=80)
    last_name = models.CharField("nom", max_length=80)
    phone = models.CharField("téléphone", max_length=30)
    email = models.EmailField("e-mail", blank=True)
    city = models.CharField("ville", max_length=80)
    activity = models.CharField("activité / profession", max_length=120,
                                help_text="Ex. : couturière, commerçante, pousseur, bayam-sellam…")
    consent = models.BooleanField("consentement au traitement des données", default=False)

    class Meta:
        abstract = True
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.reference} – {self.first_name} {self.last_name}"

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f"{self.PREFIX}-{timezone.now():%y%m}-{secrets.token_hex(3).upper()}"
        super().save(*args, **kwargs)

    def can_transition_to(self, new_status):
        return new_status in TRANSITIONS.get(self.status, [])


class AccountOpeningRequest(BaseRequest):
    PREFIX = "CPT"

    class AccountType(models.TextChoices):
        PARTICULIER = "particulier", "Particulier"
        ENTREPRISE = "entreprise", "Entreprise"
        JUNIOR = "junior", "Junior"

    account_type = models.CharField("type de compte", max_length=20, choices=AccountType.choices)
    savings_product = models.ForeignKey("products.SavingsProduct", null=True, blank=True, on_delete=models.SET_NULL,
                                        verbose_name="produit d'épargne souhaité")
    birth_date = models.DateField("date de naissance", null=True, blank=True)
    id_number = models.CharField("n° pièce d'identité", max_length=40, blank=True)
    address = models.CharField("adresse / quartier", max_length=200, blank=True)
    company_name = models.CharField("raison sociale", max_length=160, blank=True)
    monthly_income = models.PositiveIntegerField("revenu mensuel estimé (FCFA)", null=True, blank=True)

    class Meta(BaseRequest.Meta):
        verbose_name = "demande d'ouverture de compte"
        verbose_name_plural = "demandes d'ouverture de compte"


class CreditRequest(BaseRequest):
    PREFIX = "CRD"

    product = models.ForeignKey("products.CreditProduct", on_delete=models.PROTECT, verbose_name="produit de crédit")
    amount = models.PositiveIntegerField("montant demandé (FCFA)")
    duration = models.PositiveSmallIntegerField("durée (mois)")
    purpose = models.TextField("objet du financement")
    monthly_income = models.PositiveIntegerField("revenu mensuel estimé (FCFA)", null=True, blank=True)
    is_client = models.BooleanField("déjà client", default=False)

    class Meta(BaseRequest.Meta):
        verbose_name = "pré-demande de crédit"
        verbose_name_plural = "pré-demandes de crédit"


def document_path(instance, filename):
    owner = instance.account_request or instance.credit_request
    ext = filename.rsplit(".", 1)[-1].lower()
    return f"demandes/{owner.reference}/{secrets.token_hex(8)}.{ext}"


class RequestDocument(TimeStampedModel):
    """Pièce justificative. Stockée hors base, nom de fichier aléatoire."""

    account_request = models.ForeignKey(AccountOpeningRequest, null=True, blank=True, on_delete=models.CASCADE,
                                        related_name="documents")
    credit_request = models.ForeignKey(CreditRequest, null=True, blank=True, on_delete=models.CASCADE,
                                       related_name="documents")
    label = models.CharField("libellé", max_length=120, blank=True)
    file = models.FileField("fichier", upload_to=document_path, validators=[validate_document])
    original_name = models.CharField(max_length=200, blank=True)

    class Meta:
        verbose_name = "pièce justificative"
        constraints = [models.CheckConstraint(
            condition=models.Q(account_request__isnull=False) | models.Q(credit_request__isnull=False),
            name="document_rattache_a_une_demande")]

    def __str__(self):
        return self.label or self.original_name


class StatusHistory(models.Model):
    """Historique des changements de statut, visible dans l'espace client."""

    account_request = models.ForeignKey(AccountOpeningRequest, null=True, blank=True, on_delete=models.CASCADE,
                                        related_name="history")
    credit_request = models.ForeignKey(CreditRequest, null=True, blank=True, on_delete=models.CASCADE,
                                       related_name="history")
    status = models.CharField(max_length=20, choices=Status.choices)
    comment = models.TextField(blank=True)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "historique de statut"
