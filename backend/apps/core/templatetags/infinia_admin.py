"""Indicateurs du tableau de bord du back-office."""
from django import template
from django.conf import settings
from django.db.models import Sum
from django.urls import reverse

from apps.contact.models import ContactMessage
from apps.core.models import NewsletterSubscriber
from apps.demandes.models import AccountOpeningRequest, CreditRequest, Status

register = template.Library()

A_TRAITER = [Status.SOUMISE, Status.INCOMPLETE, Status.EN_ETUDE]


def _fcfa(n):
    return f"{n:,}".replace(",", " ")


@register.inclusion_tag("admin/infinia/dashboard.html", takes_context=True)
def infinia_dashboard(context):
    user = context["request"].user
    credits = CreditRequest.objects.filter(status__in=A_TRAITER)
    nouveaux = CreditRequest.objects.filter(status=Status.SOUMISE).count()
    comptes = AccountOpeningRequest.objects.filter(status__in=A_TRAITER).count()
    messages = ContactMessage.objects.filter(is_processed=False).count()
    encours = credits.aggregate(t=Sum("amount"))["t"] or 0
    url = lambda name: reverse(f"admin:{name}_changelist")  # noqa: E731

    kpis = [
        {"value": nouveaux, "label": "Nouveaux crédits", "hint": "dossiers déposés à étudier", "alert": nouveaux > 0,
         "url": url("demandes_creditrequest") + "?status__exact=soumise"},
        {"value": credits.count(), "label": "Crédits en cours", "hint": "déposés, incomplets ou en étude",
         "url": url("demandes_creditrequest")},
        {"value": f"{_fcfa(encours)}", "label": "FCFA demandés", "hint": "montant des crédits en cours",
         "url": url("demandes_creditrequest")},
        {"value": comptes, "label": "Ouvertures de compte", "hint": "demandes à traiter", "alert": comptes > 0,
         "url": url("demandes_accountopeningrequest")},
        {"value": messages, "label": "Messages non traités", "hint": "formulaire de contact", "alert": messages > 0,
         "url": url("contact_contactmessage") + "?is_processed__exact=0"},
        {"value": NewsletterSubscriber.objects.filter(is_active=True).count(), "label": "Abonnés newsletter",
         "hint": "abonnés actifs", "url": url("core_newslettersubscriber")},
    ]
    return {"kpis": kpis, "user": user, "site_url": settings.FRONTEND_URL}


@register.simple_tag(takes_context=True)
def infinia_kpis(context):
    """Indicateurs du tableau de bord, pour la page d'accueil du back-office (templates/admin/index.html)."""
    return infinia_dashboard(context)["kpis"]
