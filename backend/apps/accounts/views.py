from django.contrib.auth.tokens import default_token_generator
from django.conf import settings
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.contrib.auth import password_validation
from drf_spectacular.utils import OpenApiTypes, extend_schema
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from apps.core.throttles import AuthThrottle, FormulaireThrottle
from apps.core.utils import audit, notify_staff

from .deletion_serializers import DeletionRequestSerializer
from .models import User
from .serializers import (ChangePasswordSerializer, InfiniaTokenSerializer, PasswordResetConfirmSerializer,
                          PasswordResetRequestSerializer, RegisterSerializer, UserSerializer)


class LoginView(TokenObtainPairView):
    serializer_class = InfiniaTokenSerializer
    throttle_classes = [AuthThrottle]


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    throttle_classes = [AuthThrottle]

    def perform_create(self, serializer):
        user = serializer.save()
        audit("compte_client_cree", user.email, actor=user, request=self.request)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=ChangePasswordSerializer, responses=OpenApiTypes.OBJECT)
    def post(self, request):
        s = ChangePasswordSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        request.user.set_password(s.validated_data["new_password"])
        request.user.save()
        audit("mot_de_passe_modifie", request.user.email, request=request)
        return Response({"detail": "Mot de passe modifié."})


class PasswordResetRequestView(APIView):
    """Envoie un lien de réinitialisation. Réponse identique que l'e-mail existe ou non."""

    throttle_classes = [AuthThrottle]

    @extend_schema(request=PasswordResetRequestSerializer, responses=OpenApiTypes.OBJECT)
    def post(self, request):
        email = (request.data.get("email") or "").lower().strip()
        user = User.objects.filter(email=email, is_active=True).first()
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            link = f"{settings.FRONTEND_URL}/espace-client/reinitialiser?uid={uid}&token={token}"
            send_mail("Réinitialisation de votre mot de passe – Infinia Finance",
                      f"Bonjour,\n\nPour définir un nouveau mot de passe, ouvrez ce lien :\n{link}\n\n"
                      "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.",
                      settings.DEFAULT_FROM_EMAIL, [user.email])
            audit("reinitialisation_demandee", user.email, actor=user, request=request)
        return Response({"detail": "Si un compte existe, un e-mail a été envoyé."})


class PasswordResetConfirmView(APIView):
    throttle_classes = [AuthThrottle]

    @extend_schema(request=PasswordResetConfirmSerializer, responses=OpenApiTypes.OBJECT)
    def post(self, request):
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(request.data.get("uid", ""))))
        except (User.DoesNotExist, ValueError, TypeError):
            user = None
        if not user or not default_token_generator.check_token(user, request.data.get("token", "")):
            return Response({"detail": "Lien invalide ou expiré."}, status=status.HTTP_400_BAD_REQUEST)
        password = request.data.get("password", "")
        try:
            password_validation.validate_password(password, user)
        except Exception as exc:  # ValidationError de Django
            return Response({"password": list(getattr(exc, "messages", [str(exc)]))}, status=400)
        user.set_password(password)
        user.save()
        audit("mot_de_passe_reinitialise", user.email, actor=user, request=request)
        return Response({"detail": "Mot de passe réinitialisé."})


class DeletionRequestView(generics.CreateAPIView):
    """Demande de suppression de compte et des données associées (publique ou depuis l'espace client).

    La réponse ne dit jamais si un compte existe pour l'e-mail indiqué.
    """
    serializer_class = DeletionRequestSerializer

    throttle_classes = [FormulaireThrottle]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        extra = {}
        if user is not None:
            extra = {"user": user, "from_account": True, "email": user.email,
                     "full_name": serializer.validated_data.get("full_name") or user.get_full_name() or user.email}
        dreq = serializer.save(**extra)
        audit("demande_suppression_recue", dreq.reference, request=self.request)
        notify_staff(f"[Suppression de compte] {dreq.reference} – {dreq.full_name}",
                     f"Nouvelle demande de suppression de compte.\n\nRéférence : {dreq.reference}\n"
                     f"Depuis l'espace client : {'oui' if dreq.from_account else 'non (identité à vérifier)'}\n"
                     f"Téléphone : {dreq.phone or '—'}\nE-mail : {dreq.email or '—'}\n\n"
                     "À traiter dans le back-office : Utilisateurs et rôles › Demandes de suppression de compte.")
