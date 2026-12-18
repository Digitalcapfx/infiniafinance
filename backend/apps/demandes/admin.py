"""Back-office des demandes : filtrage, attribution, workflow d'examen et journalisation."""
from django.contrib import admin, messages

from .models import AccountOpeningRequest, CreditRequest, RequestDocument, Status, StatusHistory
from .services import change_status


class DocumentInline(admin.TabularInline):
    model = RequestDocument
    extra = 0
    fields = ["label", "file", "original_name", "created_at"]
    readonly_fields = ["original_name", "created_at"]


class HistoryInline(admin.TabularInline):
    model = StatusHistory
    extra = 0
    can_delete = False
    readonly_fields = ["status", "comment", "changed_by", "created_at"]

    def has_add_permission(self, request, obj=None):
        return False


def _status_action(new_status):
    def action(modeladmin, request, queryset):
        done = 0
        for obj in queryset:
            try:
                change_status(obj, new_status, request.user, request=request)
                done += 1
            except ValueError as exc:
                messages.warning(request, f"{obj.reference} : {exc}")
        if done:
            messages.success(request, f"{done} demande(s) passée(s) au statut « {Status(new_status).label} ».")
    action.__name__ = f"passer_{new_status}"
    action.short_description = f"Passer au statut : {Status(new_status).label}"
    return action


STATUS_ACTIONS = [_status_action(s) for s in (Status.EN_ETUDE, Status.INCOMPLETE, Status.ACCORD,
                                              Status.VALIDEE, Status.REJETEE)]


class BaseRequestAdmin(admin.ModelAdmin):
    list_filter = ["status", "city", "created_at"]
    search_fields = ["reference", "first_name", "last_name", "phone", "email"]
    readonly_fields = ["reference", "status", "user", "created_at", "updated_at"]
    inlines = [DocumentInline, HistoryInline]
    actions = STATUS_ACTIONS
    date_hierarchy = "created_at"

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if change:
            from apps.core.utils import audit
            audit("demande_modifiee_backoffice", obj.reference, request=request, champs=form.changed_data)


@admin.register(AccountOpeningRequest)
class AccountOpeningRequestAdmin(BaseRequestAdmin):
    list_display = ["reference", "first_name", "last_name", "account_type", "activity", "city", "status",
                    "assigned_agent", "created_at"]
    list_filter = ["account_type"] + BaseRequestAdmin.list_filter


@admin.register(CreditRequest)
class CreditRequestAdmin(BaseRequestAdmin):
    list_display = ["reference", "first_name", "last_name", "product", "amount", "duration", "activity", "status",
                    "assigned_agent", "created_at"]
    list_filter = ["product"] + BaseRequestAdmin.list_filter
