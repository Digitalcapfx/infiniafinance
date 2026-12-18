import logging

from django.conf import settings
from django.core.mail import send_mail

from .models import AuditLog, Notification

logger = logging.getLogger("infinia")


def client_ip(request):
    if request is None:
        return None
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    return forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")


def audit(action, target="", actor=None, request=None, **details):
    """Enregistre une opération sensible dans le journal d'audit."""
    if actor is None and request is not None and getattr(request, "user", None) and request.user.is_authenticated:
        actor = request.user
    AuditLog.objects.create(action=action, target=str(target)[:160], actor=actor,
                            ip_address=client_ip(request), details=details)


def notify_staff(subject, body):
    """Notification e-mail du service client (formulaires, demandes)."""
    try:
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [settings.NOTIFY_EMAIL])
    except Exception:  # l'échec d'envoi ne doit pas bloquer la demande
        logger.exception("Échec d'envoi de la notification e-mail")


def notify_user(user, title, message, email=True):
    if user is None:
        return
    Notification.objects.create(user=user, title=title, message=message)
    if email and user.email:
        try:
            send_mail(title, message, settings.DEFAULT_FROM_EMAIL, [user.email])
        except Exception:
            logger.exception("Échec d'envoi de l'e-mail client")
