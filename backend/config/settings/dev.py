"""Paramètres de développement local."""
from .base import *  # noqa: F401,F403

DEBUG = True
CORS_ALLOW_ALL_ORIGINS = False

# Fichiers du back-office versionnés (?v=…) : un CSS/JS modifié est rechargé automatiquement.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "apps.core.storage.VersionedStaticFilesStorage"},
}
