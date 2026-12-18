# Sécurité

Correspondance avec le cahier des charges §6.

| Exigence | Mise en œuvre | Où |
|---|---|---|
| HTTPS/TLS obligatoire | Redirection HTTPS, HSTS 1 an, cookies `Secure` | `config/settings/prod.py` |
| Hashage des mots de passe | PBKDF2 (Django) ; longueur min. 10, mots courants et tout-numérique refusés | `AUTH_PASSWORD_VALIDATORS` |
| Contrôle d'accès par rôles | Rôles client / agent / admin + permissions Django | `accounts.User.role`, `core/permissions.py` |
| Injection SQL | ORM Django exclusivement (requêtes paramétrées) | — |
| XSS | Échappement automatique React ; aucun HTML saisi n'est injecté | — |
| CSRF | Back-office : jeton CSRF ; API : jetons JWT en en-tête (pas de cookie) | — |
| Brute force | Limitation de débit sur connexion et formulaires | `REST_FRAMEWORK.DEFAULT_THROTTLE_RATES` |
| Upload malveillant | Extension, taille (5 Mo), signature binaire vérifiées ; nom de fichier aléatoire ; point d'extension antivirus | `core/validators.py` |
| Validation serveur | Sérialiseurs DRF + règles métier (limites produit, consentement) | `*/serializers.py` |
| Journalisation | Journal d'audit en lecture seule | `core.AuditLog` |
| En-têtes de sécurité | `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` | `next.config.ts`, `prod.py` |
| Minimisation des données | Le suivi public ne renvoie que le statut ; consentement explicite enregistré | `demandes/views.py` |

## À compléter avant la production

1. **MFA pour les comptes administrateurs** : installer `django-otp` (ou passer le back-office derrière
   un SSO avec MFA) — exigence du CDC non couverte par défaut.
2. **Antivirus** : brancher ClamAV dans `scan_file()` (`apps/core/validators.py`).
3. **Jetons côté navigateur** : actuellement en `sessionStorage` (effacés à la fermeture de l'onglet).
   Pour une protection maximale contre le XSS, passer à des cookies `httpOnly` via un
   *route handler* Next.js servant de proxy d'authentification.
4. **Pièces justificatives** : en production, servir `/media/demandes/` uniquement aux agents
   authentifiés (ne pas exposer le dossier publiquement dans Nginx) ou utiliser un stockage objet
   avec URL signées.
5. **WAF et supervision** : placer le site derrière un WAF/CDN et superviser la disponibilité.
6. **Comptes de démonstration** : supprimer `admin@` / `agent@infinia-finance.cm` ou changer leurs
   mots de passe.
7. Faire réaliser un test d'intrusion avant l'ouverture au public.
