"""Modèles transverses : horodatage, paramètres du site, chiffres clés,
partenaires, newsletter, journal d'audit et notifications client."""
from django.conf import settings
from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField("créé le", auto_now_add=True)
    updated_at = models.DateTimeField("modifié le", auto_now=True)

    class Meta:
        abstract = True


class SiteSettings(models.Model):
    """Paramètres globaux éditables dans le back-office (instance unique)."""

    slogan = models.CharField(max_length=160, default="Avec Infinia Finance, osez plus grand")
    hero_title = models.CharField("titre de la bannière", max_length=200,
                                  default="La finance qui avance avec ceux qui font vivre nos marchés")
    hero_subtitle = models.TextField("sous-titre de la bannière", default=(
        "Couturières, commerçantes, pousseurs, bayam-sellam, artisans : épargnez au quotidien "
        "et financez vos projets avec un partenaire de proximité."))
    phone = models.CharField("téléphone", max_length=40, default="+237 6 99 00 00 00")
    whatsapp = models.CharField(max_length=40, blank=True, default="+237 6 99 00 00 00")
    email = models.EmailField(default="contact@infinia-finance.cm")
    address = models.CharField("adresse du siège", max_length=255, default="Douala, Cameroun")
    opening_hours = models.CharField("horaires", max_length=120, default="Lun – Ven : 7h30 – 17h ; Sam : 8h – 13h")
    # Réseaux sociaux (laisser vide pour masquer l'icône sur le site)
    whatsapp_channel = models.URLField("chaîne WhatsApp", blank=True,
                                       default="https://whatsapp.com/channel/0029Vb94vr82P59bIVGbVX1a")
    facebook = models.URLField(blank=True, default="https://www.facebook.com/share/1E5he4TRKu/")
    tiktok = models.URLField("TikTok", blank=True, default="https://www.tiktok.com/@infiniafinance")
    instagram = models.URLField(blank=True, default="https://www.instagram.com/infiniafinance27")
    linkedin = models.URLField(blank=True)
    legal_notice = models.TextField("mentions légales", blank=True, default=(
        "Infinia Finance SA – Établissement de microfinance de deuxième catégorie agréé par la "
        "COBAC. Siège social : Douala, Cameroun."))

    class Meta:
        verbose_name = "paramètres du site"
        verbose_name_plural = "paramètres du site"

    def __str__(self):
        return "Paramètres du site"

    def save(self, *args, **kwargs):
        self.pk = 1  # singleton
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class KeyFigure(models.Model):
    """Bloc « statistiques institutionnelles » de la page d'accueil."""

    label = models.CharField("libellé", max_length=80)
    value = models.CharField("valeur", max_length=30, help_text="Ex. : 25 000+")
    order = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        ordering = ["order"]
        verbose_name = "chiffre clé"
        verbose_name_plural = "chiffres clés"

    def __str__(self):
        return f"{self.value} {self.label}"


class Partner(models.Model):
    class Kind(models.TextChoices):
        TRANSFERT = "transfert", "Réseau de transfert"
        INSTITUTION = "institution", "Partenaire institutionnel"
        PAIEMENT = "paiement", "Paiement / Mobile Money"

    name = models.CharField("nom", max_length=120)
    kind = models.CharField("type", max_length=20, choices=Kind.choices, default=Kind.INSTITUTION)
    logo = models.ImageField(upload_to="partenaires/", blank=True)
    url = models.URLField(blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField("actif", default=True)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "partenaire"

    def __str__(self):
        return self.name


class NewsletterSubscriber(TimeStampedModel):
    email = models.EmailField(unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "abonné newsletter"
        verbose_name_plural = "abonnés newsletter"

    def __str__(self):
        return self.email


class AuditLog(models.Model):
    """Journal des opérations sensibles (CDC §4.10 et §6)."""

    created_at = models.DateTimeField("date", auto_now_add=True, db_index=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                              on_delete=models.SET_NULL, verbose_name="auteur")
    action = models.CharField(max_length=80)
    target = models.CharField("cible", max_length=160, blank=True)
    details = models.JSONField("détails", default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "journal d'audit"
        verbose_name_plural = "journal d'audit"

    def __str__(self):
        return f"{self.created_at:%d/%m/%Y %H:%M} – {self.action} – {self.target}"


class Notification(TimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="notifications")
    title = models.CharField("titre", max_length=160)
    message = models.TextField()
    is_read = models.BooleanField("lue", default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
