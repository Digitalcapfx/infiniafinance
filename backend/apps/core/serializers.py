from rest_framework import serializers

from .models import KeyFigure, NewsletterSubscriber, Notification, Partner, SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        exclude = ["id"]


class KeyFigureSerializer(serializers.ModelSerializer):
    class Meta:
        model = KeyFigure
        fields = ["label", "value"]


class PartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Partner
        fields = ["id", "name", "kind", "logo", "url"]


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["email"]
        extra_kwargs = {"email": {"validators": []}}

    def create(self, validated_data):
        obj, _ = NewsletterSubscriber.objects.update_or_create(
            email=validated_data["email"].lower(), defaults={"is_active": True})
        return obj


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "title", "message", "is_read", "created_at"]
        read_only_fields = ["title", "message", "created_at"]
