"""
Paramètres de production : HTTPS obligatoire, cookies sécurisés, HSTS.
Cf. cahier des charges §6 « Sécurité et conformité ».
"""
from .base import *  # noqa: F401,F403

DEBUG = False

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env.bool("SECURE_SSL_REDIRECT", default=True)  # noqa: F405
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
X_FRAME_OPTIONS = "DENY"
CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS", default=[])  # noqa: F405

# Fichiers statiques renommés avec l'empreinte de leur contenu à chaque collectstatic
# (theme.3f2a9c1b.css…) : après un déploiement, les navigateurs prennent automatiquement la
# nouvelle version du back-office, et nginx peut les mettre en cache longtemps.
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    # WhiteNoise : empreinte dans le nom + compression gzip/brotli, servis par Django lui-même
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}

# Médias publics (logos des partenaires, images des produits et articles) servis par Django quand
# il n'y a pas de nginx devant (Cloud Run). Les pièces justificatives (demandes/) ne le sont jamais.
SERVE_PUBLIC_MEDIA = env.bool("SERVE_PUBLIC_MEDIA", default=False)  # noqa: F405
PUBLIC_MEDIA_PREFIXES = ("partenaires/", "produits/", "actualites/")
