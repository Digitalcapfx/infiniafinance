from django.contrib import admin

from apps.core.utils import audit

from .models import FAQ, Article, Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "status", "published_at", "author_name"]
    list_filter = ["status", "category"]
    search_fields = ["title", "excerpt"]
    prepopulated_fields = {"slug": ("title",)}
    date_hierarchy = "published_at"
    actions = ["publier", "archiver"]

    @admin.action(description="Publier les articles sélectionnés")
    def publier(self, request, queryset):
        queryset.update(status=Article.Status.PUBLIE)
        audit("articles_publies", f"{queryset.count()} article(s)", request=request)

    @admin.action(description="Archiver les articles sélectionnés")
    def archiver(self, request, queryset):
        queryset.update(status=Article.Status.ARCHIVE)
        audit("articles_archives", f"{queryset.count()} article(s)", request=request)

    def save_model(self, request, obj, form, change):
        if not obj.author_id:
            obj.author = request.user
        super().save_model(request, obj, form, change)


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ["question", "topic", "is_active", "order"]
    list_filter = ["topic", "is_active"]
    list_editable = ["is_active", "order"]
