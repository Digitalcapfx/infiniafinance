from rest_framework.permissions import BasePermission


class IsAgent(BasePermission):
    """Agent habilité ou administrateur (traitement des demandes)."""

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and (u.is_staff or getattr(u, "role", "") in ("agent", "admin")))
