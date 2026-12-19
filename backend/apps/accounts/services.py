"""Effacement des données d'un client à la suite d'une demande de suppression de compte."""
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.core.utils import audit, logger

from .models import DeletionRequest, User


def find_account(dreq):
    """Compte client concerné : celui du demandeur connecté, sinon celui de son adresse e-mail."""
    if dreq.user_id:
        return dreq.user
    if dreq.email:
        return User.objects.filter(email__iexact=dreq.email).first()
    return None


@transaction.atomic
def erase_personal_data(dreq, agent, request=None):
    """Supprime le compte en ligne et les données associées ; renvoie le bilan.

    - compte en ligne et notifications : supprimés ;
    - pré-demandes (ouverture de compte, crédit) et pièces justificatives : supprimées, sauf les
      dossiers validés / débloqués, conservés pour les obligations légales de l'établissement
      (relation client, lutte anti-blanchiment) et seulement détachés du compte en ligne ;
    - messages de contact et inscription à la newsletter : supprimés ;
    - la demande de suppression est conservée comme preuve de traitement.
    Les données sont retrouvées par le compte et par l'adresse e-mail, jamais par le seul téléphone
    (un numéro peut être partagé ou réattribué).
    """
    from apps.contact.models import ContactMessage
    from apps.core.models import NewsletterSubscriber
    from apps.demandes.models import AccountOpeningRequest, CreditRequest, Status

    if dreq.status != DeletionRequest.Status.EN_COURS:
        raise ValueError("l'identité doit d'abord être vérifiée (statut « Identité vérifiée – à supprimer »).")
    user = find_account(dreq)
    if user is not None and (user.is_staff or user.is_superuser or user.role != User.Role.CLIENT):
        raise ValueError("ce compte appartient au personnel : il se gère dans « Utilisateurs ».")
    email = (user.email if user else dreq.email or "").strip()

    match = Q(pk__in=[])
    if user is not None:
        match |= Q(user=user)
    if email:
        match |= Q(email__iexact=email)

    bilan = {"compte_en_ligne": 0, "demandes_supprimees": 0, "pieces_supprimees": 0,
             "demandes_conservees": [], "messages_contact": 0, "newsletter": 0}
    for model in (AccountOpeningRequest, CreditRequest):
        for req in model.objects.filter(match):
            if req.status == Status.VALIDEE:
                bilan["demandes_conservees"].append(req.reference)
                if req.user_id:
                    req.user = None
                    req.save(update_fields=["user"])
                continue
            for doc in req.documents.all():
                doc.file.delete(save=False)
                bilan["pieces_supprimees"] += 1
            req.delete()
            bilan["demandes_supprimees"] += 1
    if email:
        bilan["messages_contact"] = ContactMessage.objects.filter(email__iexact=email).delete()[0]
        bilan["newsletter"] = NewsletterSubscriber.objects.filter(email__iexact=email).delete()[0]
    if user is not None:
        user.delete()  # notifications supprimées en cascade
        bilan["compte_en_ligne"] = 1

    dreq.user = None
    dreq.status = DeletionRequest.Status.TRAITEE
    dreq.processed_by = agent
    dreq.processed_at = timezone.now()
    dreq.result = bilan
    dreq.save()
    audit("suppression_donnees_client", dreq.reference, actor=agent, request=request,
          **{k: (len(v) if isinstance(v, list) else v) for k, v in bilan.items()})

    if email:
        conserve = ""
        if bilan["demandes_conservees"]:
            conserve = ("\n\nLes dossiers suivants, déjà validés, sont conservés pendant la durée imposée par la "
                        "réglementation des établissements de microfinance : "
                        + ", ".join(bilan["demandes_conservees"]) + ".")
        try:
            send_mail(f"Infinia Finance – suppression de vos données ({dreq.reference})",
                      "Bonjour,\n\nVotre demande de suppression de compte a été traitée : votre compte en ligne "
                      "et les données associées ont été supprimés." + conserve
                      + "\n\nInfinia Finance SA", settings.DEFAULT_FROM_EMAIL, [email])
        except Exception:
            logger.exception("Échec d'envoi de la confirmation de suppression")
    return bilan
