from rest_framework import serializers

from .models import DeletionRequest


class DeletionRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeletionRequest
        fields = ["reference", "full_name", "email", "phone", "client_number", "reason"]
        read_only_fields = ["reference"]
        extra_kwargs = {"full_name": {"required": False, "allow_blank": True}}

    def validate(self, attrs):
        request = self.context.get("request")
        connecte = request is not None and request.user.is_authenticated
        if not connecte:
            if not (attrs.get("full_name") or "").strip():
                raise serializers.ValidationError({"full_name": "Ce champ est obligatoire."})
            if not attrs.get("email") and not attrs.get("phone"):
                raise serializers.ValidationError({"email": "Indiquez votre e-mail ou votre téléphone."})
        return attrs
