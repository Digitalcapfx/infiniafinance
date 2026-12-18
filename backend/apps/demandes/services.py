"""Logique métier des demandes : création avec pièces, changement de statut."""
from django.db import transaction

from apps.core.utils import audit, notify_staff, notify_user

from .models import AccountOpeningRequest, RequestDocument, StatusHistory


def _owner_kwargs(obj):
    key = "account_request" if isinstance(obj, AccountOpeningRequest) else "credit_request"
    return {key: obj}


@transaction.atomic
def create_request(serializer, files, request):
    user = request.user if request.user.is_authenticated else None
    obj = serializer.save(user=user)
    for f in files:
        RequestDocument.objects.create(file=f, original_name=f.name[:200], **_owner_kwargs(obj))
    StatusHistory.objects.create(status=obj.status, comment="Dossier reçu", **_owner_kwargs(obj))
    audit("demande_soumise", obj.reference, request=request, type=obj._meta.model_name)
    notify_staff(f"Nouvelle demande {obj.reference}",
                 f"{obj._meta.verbose_name.capitalize()} de {obj.first_name} {obj.last_name} "
                 f"({obj.activity}, {obj.city}) – tél. {obj.phone}.")
    if user:
        notify_user(user, f"Demande {obj.reference} reçue",
                    "Votre demande a bien été reçue. Un conseiller vous contactera sous 48 h ouvrées.")
    return obj


def change_status(obj, new_status, actor, comment="", request=None, force=False):
    if not force and not obj.can_transition_to(new_status):
        raise ValueError(f"Transition {obj.status} → {new_status} non autorisée.")
    old = obj.status
    obj.status = new_status
    if comment:
        obj.client_message = comment
    obj.save(update_fields=["status", "client_message", "updated_at"])
    StatusHistory.objects.create(status=new_status, comment=comment, changed_by=actor, **_owner_kwargs(obj))
    audit("statut_modifie", obj.reference, actor=actor, request=request, ancien=old, nouveau=new_status)
    if obj.user:
        notify_user(obj.user, f"Demande {obj.reference} : {obj.get_status_display()}",
                    comment or f"Le statut de votre demande est désormais : {obj.get_status_display()}.")
