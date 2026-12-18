from django.db import models
from django.utils.text import slugify


class BaseProduct(models.Model):
    name = models.CharField("nom", max_length=120)
    slug = models.SlugField(unique=True, blank=True)
    tagline = models.CharField("accroche", max_length=200, blank=True)
    description = models.TextField()
    advantages = models.JSONField("avantages", default=list, blank=True,
                                  help_text='Liste de textes, ex. ["Sans frais de tenue", "Retrait libre"]')
    target = models.CharField("public cible", max_length=200, blank=True,
                              help_text="Ex. : commerçants, couturières, pousseurs…")
    icon = models.CharField("icône", max_length=40, default="wallet")
    image = models.ImageField(upload_to="produits/", blank=True)
    order = models.PositiveSmallIntegerField("ordre", default=0)
    is_active = models.BooleanField("publié", default=True)

    class Meta:
        abstract = True
        ordering = ["order", "name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class SavingsProduct(BaseProduct):
    """Fiche produit d'épargne (CDC §4.2)."""

    conditions = models.TextField(blank=True)
    min_deposit = models.PositiveIntegerField("dépôt minimum (FCFA)", default=0)
    interest_rate = models.DecimalField("taux annuel (%)", max_digits=5, decimal_places=2, default=0)
    duration = models.CharField("durée", max_length=80, blank=True)
    withdrawals = models.CharField("retraits", max_length=160, blank=True)

    class Meta(BaseProduct.Meta):
        verbose_name = "produit d'épargne"
        verbose_name_plural = "produits d'épargne"


class CreditProduct(BaseProduct):
    """Fiche produit de financement (CDC §4.3)."""

    eligibility = models.TextField("critères d'éligibilité", blank=True)
    min_amount = models.PositiveIntegerField("montant minimum (FCFA)", default=50_000)
    max_amount = models.PositiveIntegerField("montant maximum (FCFA)", default=5_000_000)
    min_duration = models.PositiveSmallIntegerField("durée min. (mois)", default=3)
    max_duration = models.PositiveSmallIntegerField("durée max. (mois)", default=24)
    interest_rate = models.DecimalField("taux indicatif annuel (%)", max_digits=5, decimal_places=2, default=18)
    fees_rate = models.DecimalField("frais de dossier (%)", max_digits=4, decimal_places=2, default=1)
    guarantees = models.TextField("garanties", blank=True)
    required_documents = models.JSONField("pièces à fournir", default=list, blank=True)

    class Meta(BaseProduct.Meta):
        verbose_name = "produit de crédit"
        verbose_name_plural = "produits de crédit"
