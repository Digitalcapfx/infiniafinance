from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from .models import FAQ, Article, Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug"]


class ArticleListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    cover = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = ["title", "slug", "category", "excerpt", "cover", "author_name", "published_at"]

    @extend_schema_field(serializers.CharField(allow_null=True))
    def get_cover(self, obj):
        if obj.image:
            req = self.context.get("request")
            return req.build_absolute_uri(obj.image.url) if req else obj.image.url
        return obj.image_url or None


class ArticleDetailSerializer(ArticleListSerializer):
    class Meta(ArticleListSerializer.Meta):
        fields = ArticleListSerializer.Meta.fields + ["content"]


class FAQSerializer(serializers.ModelSerializer):
    topic_label = serializers.CharField(source="get_topic_display")

    class Meta:
        model = FAQ
        fields = ["id", "question", "answer", "topic", "topic_label"]
