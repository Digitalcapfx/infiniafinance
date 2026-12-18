from django.contrib import admin

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["full_name", "subject", "phone", "agency", "is_processed", "created_at"]
    list_filter = ["subject", "is_processed", "agency"]
    list_editable = ["is_processed"]
    search_fields = ["full_name", "email", "phone", "message"]
    readonly_fields = ["full_name", "email", "phone", "subject", "message", "agency", "created_at"]
