"""Routage principal. Toutes les routes de l'API sont préfixées par /api/."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from apps.agencies.views import AgencyViewSet
from apps.contact.views import ContactView
from apps.content.views import ArticleViewSet, CategoryViewSet, FAQViewSet
from apps.core.views import public_media
from apps.core.views import HomeView, NewsletterView, NotificationViewSet, SiteSettingsView
from apps.products.views import CreditProductViewSet, SavingsProductViewSet, SimulatorView

router = DefaultRouter()
router.register("epargne", SavingsProductViewSet, basename="epargne")
router.register("credits", CreditProductViewSet, basename="credits")
router.register("actualites", ArticleViewSet, basename="actualites")
router.register("categories", CategoryViewSet, basename="categories")
router.register("faq", FAQViewSet, basename="faq")
router.register("agences", AgencyViewSet, basename="agences")
router.register("notifications", NotificationViewSet, basename="notifications")

api = [
    path("", include(router.urls)),
    path("accueil/", HomeView.as_view(), name="home"),
    path("parametres/", SiteSettingsView.as_view(), name="site-settings"),
    path("newsletter/", NewsletterView.as_view(), name="newsletter"),
    path("contact/", ContactView.as_view(), name="contact"),
    path("simulateur/", SimulatorView.as_view(), name="simulator"),
    path("auth/", include("apps.accounts.urls")),
    path("demandes/", include("apps.demandes.urls")),
    # Documentation OpenAPI
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger"),
    path("redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

urlpatterns = [
    path(settings.ADMIN_URL, admin.site.urls),  # /backoffice_infinia/ par défaut
    path("api/", include(api)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
elif getattr(settings, "SERVE_PUBLIC_MEDIA", False):
    urlpatterns += [path("media/<path:path>", public_media, name="public-media")]
