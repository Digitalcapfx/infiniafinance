from rest_framework import serializers

from apps.core.validators import validate_document

from .models import AccountOpeningRequest, CreditRequest, RequestDocument, StatusHistory

COMMON_READ_ONLY = ["reference", "status", "client_message", "created_at"]


class DocumentField(serializers.ListField):
    child = serializers.FileField(validators=[validate_document])


class StatusHistorySerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display")

    class Meta:
        model = StatusHistory
        fields = ["status", "status_label", "comment", "created_at"]


class RequestDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RequestDocument
        fields = ["id", "label", "original_name", "created_at"]


class _BaseRequestSerializer(serializers.ModelSerializer):
    documents = DocumentField(write_only=True, required=False, max_length=6)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Votre consentement est requis pour traiter la demande.")
        return value

    def create(self, validated_data):
        validated_data.pop("documents", None)
        return super().create(validated_data)


class AccountOpeningRequestSerializer(_BaseRequestSerializer):
    class Meta:
        model = AccountOpeningRequest
        exclude = ["user", "assigned_agent", "agent_notes", "updated_at", "id"]
        read_only_fields = COMMON_READ_ONLY

    def validate(self, attrs):
        if attrs.get("account_type") == AccountOpeningRequest.AccountType.ENTREPRISE and not attrs.get("company_name"):
            raise serializers.ValidationError({"company_name": "La raison sociale est requise pour un compte entreprise."})
        return attrs


class CreditRequestSerializer(_BaseRequestSerializer):
    product = serializers.SlugRelatedField(slug_field="slug", queryset=CreditRequest._meta.get_field("product")
                                           .related_model.objects.filter(is_active=True))
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = CreditRequest
        exclude = ["user", "assigned_agent", "agent_notes", "updated_at", "id"]
        read_only_fields = COMMON_READ_ONLY

    def validate(self, attrs):
        p = attrs["product"]
        if not p.min_amount <= attrs["amount"] <= p.max_amount:
            raise serializers.ValidationError({"amount": f"Montant hors limites pour « {p.name} »."})
        if not p.min_duration <= attrs["duration"] <= p.max_duration:
            raise serializers.ValidationError({"duration": f"Durée hors limites pour « {p.name} »."})
        return attrs


class MyAccountRequestSerializer(AccountOpeningRequestSerializer):
    history = StatusHistorySerializer(many=True, read_only=True)
    documents_list = RequestDocumentSerializer(source="documents", many=True, read_only=True)


class MyCreditRequestSerializer(CreditRequestSerializer):
    history = StatusHistorySerializer(many=True, read_only=True)
    documents_list = RequestDocumentSerializer(source="documents", many=True, read_only=True)


class TrackingSerializer(serializers.Serializer):
    reference = serializers.CharField()
    phone = serializers.CharField()


