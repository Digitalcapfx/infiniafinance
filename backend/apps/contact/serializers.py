from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["full_name", "email", "phone", "subject", "message", "agency"]

    def validate_message(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Votre message est trop court.")
        return value
