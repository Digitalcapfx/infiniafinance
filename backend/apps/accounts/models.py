from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("L'adresse e-mail est obligatoire.")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.update(is_staff=True, is_superuser=True, role=User.Role.ADMIN)
        return self._create_user(email, password, **extra)


class User(AbstractUser):
    """Utilisateur identifié par son e-mail, avec un rôle métier (RBAC)."""

    class Role(models.TextChoices):
        CLIENT = "client", "Client"
        AGENT = "agent", "Agent habilité"
        ADMIN = "admin", "Administrateur"

    username = None
    email = models.EmailField("adresse e-mail", unique=True)
    phone = models.CharField("téléphone", max_length=30, blank=True)
    role = models.CharField("rôle", max_length=10, choices=Role.choices, default=Role.CLIENT)
    client_number = models.CharField("numéro client", max_length=20, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        verbose_name = "utilisateur"

    def __str__(self):
        return self.get_full_name() or self.email


class DeletionRequest(models.Model):
    """Demande de suppression d'un compte en ligne et des données associées.

    La suppression n'est jamais automatique : un agent vérifie l'identité du demandeur, puis un
    administrateur exécute l'effacement depuis le back-office (cf. apps.accounts.services).
    La demande elle-même est conservée comme preuve de traitement.
    """

    class Status(models.TextChoices):
        RECUE = "recue", "Reçue"
        EN_COURS = "en_cours", "Identité vérifiée – à supprimer"
        TRAITEE = "traitee", "Traitée – données supprimées"
        REFUSEE = "refusee", "Refusée"

    reference = models.CharField("référence", max_length=20, unique=True, editable=False)
    full_name = models.CharField("nom complet", max_length=120)
    email = models.EmailField("e-mail", blank=True)
    phone = models.CharField("téléphone", max_length=30, blank=True)
    client_number = models.CharField("numéro client", max_length=20, blank=True)
    reason = models.TextField("motif (facultatif)", blank=True)
    user = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL,
                             related_name="deletion_requests", verbose_name="compte en ligne")
    from_account = models.BooleanField("envoyée depuis l'espace client", default=False,
                                       help_text="Le demandeur était connecté : son identité est déjà vérifiée.")
    status = models.CharField("statut", max_length=10, choices=Status.choices, default=Status.RECUE)
    agent_notes = models.TextField("notes internes / motif du refus", blank=True)
    processed_by = models.ForeignKey("accounts.User", null=True, blank=True, on_delete=models.SET_NULL,
                                     related_name="+", verbose_name="traitée par")
    processed_at = models.DateTimeField("traitée le", null=True, blank=True)
    result = models.JSONField("bilan de la suppression", default=dict, blank=True)
    created_at = models.DateTimeField("reçue le", auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "demande de suppression de compte"
        verbose_name_plural = "demandes de suppression de compte"

    def save(self, *args, **kwargs):
        if not self.reference:
            import secrets

            from django.utils import timezone
            self.reference = f"SUP-{timezone.now():%y%m}-{secrets.token_hex(3).upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} – {self.full_name}"
