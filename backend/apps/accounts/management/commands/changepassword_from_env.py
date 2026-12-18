"""Redéfinit le mot de passe d'un administrateur depuis l'environnement (récupération d'accès).

Utilisé par la tâche Cloud Run « infiniafinance-init » : DJANGO_SUPERUSER_EMAIL et
DJANGO_SUPERUSER_PASSWORD (secret « infiniafinance-admin-password ») sont fournis à la tâche.
Le compte est réactivé et garde (ou retrouve) ses droits d'administrateur.
"""
import os

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Redéfinit le mot de passe de DJANGO_SUPERUSER_EMAIL avec DJANGO_SUPERUSER_PASSWORD."

    def handle(self, *args, **options):
        email = os.environ.get("DJANGO_SUPERUSER_EMAIL", "").strip()
        password = os.environ.get("DJANGO_SUPERUSER_PASSWORD", "")
        if not email or not password:
            raise CommandError("DJANGO_SUPERUSER_EMAIL et DJANGO_SUPERUSER_PASSWORD sont obligatoires.")
        User = get_user_model()
        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            User.objects.create_superuser(email, password)
            self.stdout.write(self.style.SUCCESS(f"Administrateur {email} créé."))
            return
        validate_password(password, user)
        user.set_password(password)
        user.is_active = user.is_staff = user.is_superuser = True
        user.save()
        self.stdout.write(self.style.SUCCESS(f"Mot de passe de {email} redéfini."))
