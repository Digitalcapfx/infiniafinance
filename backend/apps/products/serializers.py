from rest_framework import serializers

from .models import CreditProduct, SavingsProduct


class SavingsProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavingsProduct
        exclude = ["is_active", "order"]


class CreditProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = CreditProduct
        exclude = ["is_active", "order"]


class SimulationInputSerializer(serializers.Serializer):
    amount = serializers.IntegerField(min_value=10_000, max_value=500_000_000)
    duration = serializers.IntegerField(min_value=1, max_value=240, help_text="en mois")
    annual_rate = serializers.FloatField(min_value=0, max_value=60, required=False)
    product = serializers.SlugRelatedField(slug_field="slug", queryset=CreditProduct.objects.filter(is_active=True),
                                           required=False, allow_null=True)
    with_schedule = serializers.BooleanField(default=False)

    def validate(self, attrs):
        product = attrs.get("product")
        if product:
            if not product.min_amount <= attrs["amount"] <= product.max_amount:
                raise serializers.ValidationError(
                    {"amount": f"Pour ce produit : entre {product.min_amount:,} et {product.max_amount:,} FCFA.".replace(",", " ")})
            if not product.min_duration <= attrs["duration"] <= product.max_duration:
                raise serializers.ValidationError(
                    {"duration": f"Pour ce produit : entre {product.min_duration} et {product.max_duration} mois."})
            attrs.setdefault("annual_rate", float(product.interest_rate))
        elif "annual_rate" not in attrs:
            raise serializers.ValidationError({"annual_rate": "Indiquez un taux ou choisissez un produit."})
        return attrs
