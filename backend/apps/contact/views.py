from rest_framework import generics

from apps.core.throttles import FormulaireThrottle
from apps.core.utils import notify_staff

from .serializers import ContactMessageSerializer


class ContactView(generics.CreateAPIView):
    serializer_class = ContactMessageSerializer
    throttle_classes = [FormulaireThrottle]

    def perform_create(self, serializer):
        msg = serializer.save()
        notify_staff(f"[Contact] {msg.get_subject_display()} – {msg.full_name}",
                     f"{msg.message}\n\nTél. : {msg.phone}\nE-mail : {msg.email or '—'}")
