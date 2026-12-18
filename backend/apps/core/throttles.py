from rest_framework.throttling import AnonRateThrottle


class FormulaireThrottle(AnonRateThrottle):
    """Limite les soumissions de formulaires publics (anti-spam)."""

    scope = "formulaires"


class AuthThrottle(AnonRateThrottle):
    """Limite les tentatives de connexion (anti brute-force)."""

    scope = "auth"


class SuiviThrottle(AnonRateThrottle):
    """Suivi de demande : quota distinct des formulaires, pour que l'actualisation automatique
    du statut (toutes les 5 min côté site) n'empêche pas le client d'envoyer une demande."""

    scope = "suivi"
