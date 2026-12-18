from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework import generics, mixins, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.content.models import Article
from apps.content.serializers import ArticleListSerializer
from apps.products.models import CreditProduct, SavingsProduct
from apps.products.serializers import CreditProductSerializer, SavingsProductSerializer

from .models import KeyFigure, Notification, Partner, SiteSettings
from .serializers import (KeyFigureSerializer, NewsletterSerializer, NotificationSerializer,
                          PartnerSerializer, SiteSettingsSerializer)
from .throttles import FormulaireThrottle


class SiteSettingsView(APIView):
    @extend_schema(responses=SiteSettingsSerializer)
    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)


class HomeView(APIView):
    """Agrège en un seul appel les contenus de la page d'accueil."""

    @extend_schema(responses=OpenApiTypes.OBJECT)
    def get(self, request):
        ctx = {"request": request}
        return Response({
            "settings": SiteSettingsSerializer(SiteSettings.load()).data,
            "key_figures": KeyFigureSerializer(KeyFigure.objects.all(), many=True).data,
            "savings": SavingsProductSerializer(SavingsProduct.objects.filter(is_active=True)[:5], many=True, context=ctx).data,
            "credits": CreditProductSerializer(CreditProduct.objects.filter(is_active=True)[:6], many=True, context=ctx).data,
            "articles": ArticleListSerializer(Article.objects.published()[:3], many=True, context=ctx).data,
            "partners": PartnerSerializer(Partner.objects.filter(is_active=True), many=True, context=ctx).data,
        })


class NewsletterView(generics.CreateAPIView):
    serializer_class = NewsletterSerializer
    throttle_classes = [FormulaireThrottle]


class NotificationViewSet(mixins.ListModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "patch"]

    queryset = Notification.objects.none()

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Notification.objects.none()
        return Notification.objects.filter(user=self.request.user)


def public_media(request, path):
    """Médias publics en production sans nginx (Cloud Run) : logos, images produits et articles.

    Les pièces justificatives (demandes/…) ne sont jamais servies ici : 404.
    """
    from django.conf import settings
    from django.http import Http404
    from django.views.static import serve

    if not path.startswith(getattr(settings, "PUBLIC_MEDIA_PREFIXES", ())) or ".." in path:
        raise Http404
    response = serve(request, path, document_root=settings.MEDIA_ROOT)
    response["Cache-Control"] = "public, max-age=3600"
    return response
