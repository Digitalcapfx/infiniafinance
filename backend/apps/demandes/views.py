from django.db.models import Q
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.throttles import FormulaireThrottle, SuiviThrottle

from .models import AccountOpeningRequest, CreditRequest
from .serializers import (AccountOpeningRequestSerializer, CreditRequestSerializer, MyAccountRequestSerializer,
                          MyCreditRequestSerializer, StatusHistorySerializer, TrackingSerializer)
from .services import create_request


class _SubmitView(generics.CreateAPIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    throttle_classes = [FormulaireThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        files = request.FILES.getlist("documents")
        obj = create_request(serializer, files, request)
        return Response({"reference": obj.reference, "status": obj.status,
                         "detail": "Demande enregistrée. Conservez votre référence pour le suivi."},
                        status=status.HTTP_201_CREATED)


class AccountOpeningSubmitView(_SubmitView):
    serializer_class = AccountOpeningRequestSerializer


class CreditRequestSubmitView(_SubmitView):
    serializer_class = CreditRequestSerializer


class TrackingView(APIView):
    """Suivi public d'une demande par référence + téléphone (données minimales)."""

    throttle_classes = [SuiviThrottle]

    @extend_schema(request=TrackingSerializer, responses=OpenApiTypes.OBJECT)
    def post(self, request):
        s = TrackingSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        ref, phone = s.validated_data["reference"].strip().upper(), s.validated_data["phone"].replace(" ", "")
        model = AccountOpeningRequest if ref.startswith("CPT") else CreditRequest
        obj = model.objects.filter(reference=ref).first()
        if not obj or obj.phone.replace(" ", "") != phone:
            return Response({"detail": "Aucune demande ne correspond à ces informations."}, status=404)
        return Response({"reference": obj.reference, "status": obj.status, "status_label": obj.get_status_display(),
                         "client_message": obj.client_message,
                         "history": StatusHistorySerializer(obj.history.all(), many=True).data})


class MyRequestsView(APIView):
    """Espace client : historique des demandes de l'utilisateur connecté."""

    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=OpenApiTypes.OBJECT)
    def get(self, request):
        u = request.user
        own = Q(user=u) | Q(email__iexact=u.email)
        ctx = {"request": request}
        return Response({
            "accounts": MyAccountRequestSerializer(AccountOpeningRequest.objects.filter(own), many=True, context=ctx).data,
            "credits": MyCreditRequestSerializer(CreditRequest.objects.filter(own).select_related("product"),
                                                 many=True, context=ctx).data,
        })
