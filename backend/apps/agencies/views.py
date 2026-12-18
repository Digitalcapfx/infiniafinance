from rest_framework import viewsets

from .models import Agency
from .serializers import AgencySerializer


class AgencyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agency.objects.filter(is_active=True)
    serializer_class = AgencySerializer
    filterset_fields = ["city"]
    search_fields = ["name", "city", "district"]
    pagination_class = None
