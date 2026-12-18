from dataclasses import asdict

from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CreditProduct, SavingsProduct
from .serializers import CreditProductSerializer, SavingsProductSerializer, SimulationInputSerializer
from .simulator import simulate


class SavingsProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SavingsProduct.objects.filter(is_active=True)
    serializer_class = SavingsProductSerializer
    lookup_field = "slug"
    pagination_class = None


class CreditProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CreditProduct.objects.filter(is_active=True)
    serializer_class = CreditProductSerializer
    lookup_field = "slug"
    pagination_class = None


class SimulatorView(APIView):
    @extend_schema(request=SimulationInputSerializer, responses=OpenApiTypes.OBJECT)
    def post(self, request):
        s = SimulationInputSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data
        product = d.get("product")
        result = simulate(d["amount"], d["duration"], d["annual_rate"],
                          float(product.fees_rate) if product else 0.0, d["with_schedule"])
        return Response(asdict(result))
