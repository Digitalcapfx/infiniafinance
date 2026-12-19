from django.contrib import admin, messages
from django.contrib.admin import helpers
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.template.response import TemplateResponse
from django.utils import timezone

from apps.core.utils import audit

from .models import DeletionRequest, User
from .services import erase_personal_data, find_account


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ["email"]
    list_display = ["email", "first_name", "last_name", "role", "is_active", "last_login"]
    list_filter = ["role", "is_active", "is_staff"]
    search_fields = ["email", "first_name", "last_name", "phone", "client_number"]
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Identité", {"fields": ("first_name", "last_name", "phone", "client_number")}),
        ("Rôle et accès", {"fields": ("role", "is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = ((None, {"classes": ("wide",), "fields": ("email", "role", "password1", "password2")}),)


@admin.register(DeletionRequest)
class DeletionRequestAdmin(admin.ModelAdmin):
    """Demandes de suppression : vérification d'identité, puis effacement (irréversible) avec confirmation."""

    list_display = ["reference", "full_name", "email", "phone", "from_account", "status", "created_at", "processed_at"]
    list_filter = ["status", "from_account"]
    search_fields = ["reference", "full_name", "email", "phone", "client_number"]
    readonly_fields = ["reference", "full_name", "email", "phone", "client_number", "reason", "user", "from_account",
                       "compte_trouve", "status", "processed_by", "processed_at", "bilan", "created_at"]
    fields = ["reference", "status", "from_account", "full_name", "email", "phone", "client_number", "reason",
              "user", "compte_trouve", "agent_notes", "processed_by", "processed_at", "bilan", "created_at"]
    actions = ["verifier_identite", "supprimer_donnees", "refuser"]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False  # la demande est conservée comme preuve de traitement

    @admin.display(description="compte en ligne trouvé")
    def compte_trouve(self, obj):
        if obj.status == DeletionRequest.Status.TRAITEE:
            return "— (supprimé)"
        user = find_account(obj)
        return f"{user.email} ({user.get_role_display()})" if user else "Aucun compte en ligne pour cet e-mail"

    @admin.display(description="bilan de la suppression")
    def bilan(self, obj):
        r = obj.result or {}
        if not r:
            return "—"
        conserv = ", ".join(r.get("demandes_conservees") or []) or "aucune"
        return (f"Compte en ligne : {r.get('compte_en_ligne', 0)} · Demandes supprimées : {r.get('demandes_supprimees', 0)}"
                f" · Pièces : {r.get('pieces_supprimees', 0)} · Messages : {r.get('messages_contact', 0)}"
                f" · Newsletter : {r.get('newsletter', 0)} · Dossiers validés conservés : {conserv}")

    @admin.action(description="1. Identité vérifiée : prêt à supprimer")
    def verifier_identite(self, request, queryset):
        n = 0
        for obj in queryset.filter(status=DeletionRequest.Status.RECUE):
            obj.status = DeletionRequest.Status.EN_COURS
            obj.save(update_fields=["status", "updated_at"])
            audit("demande_suppression_identite_verifiee", obj.reference, request=request)
            n += 1
        self.message_user(request, f"{n} demande(s) prête(s) à supprimer." if n else
                          "Aucune demande au statut « Reçue » dans la sélection.", messages.SUCCESS if n else messages.WARNING)

    @admin.action(description="2. Supprimer le compte et les données (irréversible)")
    def supprimer_donnees(self, request, queryset):
        if not request.user.has_perm("accounts.delete_user"):
            self.message_user(request, "Seul un administrateur peut exécuter une suppression.", messages.ERROR)
            return None
        prets = list(queryset.filter(status=DeletionRequest.Status.EN_COURS))
        if not prets:
            self.message_user(request, "Choisissez des demandes au statut « Identité vérifiée – à supprimer ».",
                              messages.WARNING)
            return None
        if request.POST.get("confirmer") != "oui":
            return TemplateResponse(request, "admin/accounts/deletionrequest/confirmer_suppression.html", {
                **self.admin_site.each_context(request), "title": "Confirmer la suppression des données",
                "demandes": [(d, find_account(d)) for d in prets], "opts": self.model._meta,
                "action_checkbox_name": helpers.ACTION_CHECKBOX_NAME,
            })
        for d in prets:
            try:
                bilan = erase_personal_data(d, request.user, request=request)
                garde = f" ; dossiers validés conservés : {', '.join(bilan['demandes_conservees'])}" \
                    if bilan["demandes_conservees"] else ""
                self.message_user(request, f"{d.reference} : données supprimées ({bilan['demandes_supprimees']} demande(s),"
                                  f" {bilan['pieces_supprimees']} pièce(s)){garde}.", messages.SUCCESS)
            except ValueError as exc:
                self.message_user(request, f"{d.reference} : {exc}", messages.ERROR)
        return None

    @admin.action(description="Refuser (motif obligatoire dans les notes internes)")
    def refuser(self, request, queryset):
        n = 0
        for obj in queryset.exclude(status=DeletionRequest.Status.TRAITEE):
            if not obj.agent_notes.strip():
                self.message_user(request, f"{obj.reference} : renseignez d'abord le motif dans les notes internes.",
                                  messages.WARNING)
                continue
            obj.status, obj.processed_by, obj.processed_at = DeletionRequest.Status.REFUSEE, request.user, timezone.now()
            obj.save()
            audit("demande_suppression_refusee", obj.reference, request=request)
            n += 1
        if n:
            self.message_user(request, f"{n} demande(s) refusée(s).", messages.SUCCESS)
