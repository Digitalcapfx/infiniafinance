"""Contrôle des fichiers téléversés (CDC §6 : protection contre l'upload malveillant).

Trois niveaux : extension autorisée, taille maximale, signature binaire (« magic bytes »)
cohérente avec l'extension. Un antivirus (ex. ClamAV) peut être branché dans `scan_file`.
"""
from django.conf import settings
from django.core.exceptions import ValidationError

SIGNATURES = {
    "pdf": [b"%PDF"],
    "png": [b"\x89PNG\r\n\x1a\n"],
    "jpg": [b"\xff\xd8\xff"],
    "jpeg": [b"\xff\xd8\xff"],
}


def scan_file(uploaded):  # pragma: no cover - point d'extension
    """Brancher ici un antivirus (clamd) en production."""
    return True


def validate_document(uploaded):
    name = uploaded.name.lower()
    ext = name.rsplit(".", 1)[-1] if "." in name else ""
    if ext not in settings.UPLOAD_ALLOWED_EXTENSIONS:
        raise ValidationError("Format non autorisé. Formats acceptés : PDF, JPG, PNG.")
    if uploaded.size > settings.UPLOAD_MAX_SIZE:
        raise ValidationError("Fichier trop volumineux (5 Mo maximum).")
    head = uploaded.read(8)
    uploaded.seek(0)
    if not any(head.startswith(sig) for sig in SIGNATURES[ext]):
        raise ValidationError("Le contenu du fichier ne correspond pas à son extension.")
    if not scan_file(uploaded):
        raise ValidationError("Fichier rejeté par le contrôle antivirus.")
