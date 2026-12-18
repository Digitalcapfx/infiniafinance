from django.conf import settings
from django.contrib import admin

from .models import AuditLog, KeyFigure, NewsletterSubscriber, Notification, Partner, SiteSettings

admin.site.site_header = "Infinia Finance SA – Back-office"
admin.site.site_title = "Infinia Finance SA"
admin.site.index_title = "Tableau de bord"
admin.site.site_url = settings.FRONTEND_URL  # lien « Voir le site »


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(KeyFigure)
class KeyFigureAdmin(admin.ModelAdmin):
    list_display = ["value", "label", "order"]
    list_editable = ["order"]


@admin.register(Partner)
class PartnerAdmin(admin.ModelAdmin):
    list_display = ["name", "kind", "is_active", "order"]
    list_filter = ["kind", "is_active"]
    list_editable = ["is_active", "order"]


@admin.register(NewsletterSubscriber)
class NewsletterAdmin(admin.ModelAdmin):
    list_display = ["email", "is_active", "created_at"]
    search_fields = ["email"]


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "is_read", "created_at"]
    list_filter = ["is_read"]


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    """Journal en lecture seule : aucune modification ni suppression possible."""

    list_display = ["created_at", "action", "target", "actor", "ip_address"]
    list_filter = ["action"]
    search_fields = ["target", "actor__email"]
    readonly_fields = [f.name for f in AuditLog._meta.fields]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
