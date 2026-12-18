from rest_framework import viewsets

from .models import FAQ, Article, Category
from .serializers import ArticleDetailSerializer, ArticleListSerializer, CategorySerializer, FAQSerializer


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    lookup_field = "slug"
    filterset_fields = {"category__slug": ["exact"]}
    search_fields = ["title", "excerpt", "content"]

    def get_queryset(self):
        return Article.objects.published().select_related("category")

    def get_serializer_class(self):
        return ArticleDetailSerializer if self.action == "retrieve" else ArticleListSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = "slug"
    pagination_class = None


class FAQViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = FAQ.objects.filter(is_active=True)
    serializer_class = FAQSerializer
    filterset_fields = ["topic"]
    pagination_class = None
