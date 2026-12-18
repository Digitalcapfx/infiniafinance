from django.contrib import admin

from .models import CreditProduct, SavingsProduct


@admin.register(SavingsProduct)
class SavingsProductAdmin(admin.ModelAdmin):
    list_display = ["name", "min_deposit", "interest_rate", "is_active", "order"]
    list_editable = ["is_active", "order"]
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ["name"]


@admin.register(CreditProduct)
class CreditProductAdmin(admin.ModelAdmin):
    list_display = ["name", "min_amount", "max_amount", "interest_rate", "max_duration", "is_active", "order"]
    list_editable = ["is_active", "order"]
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ["name"]
