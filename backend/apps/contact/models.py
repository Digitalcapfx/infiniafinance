from django.db import models

from apps.core.models import TimeStampedModel


class ContactMessage(TimeStampedModel):
    class Subject(models.TextChoices):
        INFO = "information", "Demande d'information"
        EPARGNE = "epargne", "Épargne"
        CREDIT = "credit", "Crédit"
        DIGITAL = "digital", "Services numériques"
        RECLAMATION = "reclamation", "Réclamation"
        PARTENARIAT = "partenariat", "Partenariat"

    full_name = models.CharField("nom complet", max_length=120)
    email = models.EmailField(blank=True)
    phone = models.CharField("téléphone", max_length=30)
    subject = models.CharField("objet", max_length=20, choices=Subject.choices, default=Subject.INFO)
    message = models.TextField()
    agency = models.ForeignKey("agencies.Agency", null=True, blank=True, on_delete=models.SET_NULL)
    is_processed = models.BooleanField("traité", default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "message de contact"
        verbose_name_plural = "messages de contact"

    def __str__(self):
        return f"{self.full_name} – {self.get_subject_display()}"
