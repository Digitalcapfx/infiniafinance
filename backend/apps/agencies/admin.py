from django.contrib import admin

from .models import Agency


@admin.register(Agency)
class AgencyAdmin(admin.ModelAdmin):
    list_display = ["name", "city", "district", "phone", "is_head_office", "is_active"]
    list_filter = ["city", "is_active"]
    search_fields = ["name", "city", "district"]
