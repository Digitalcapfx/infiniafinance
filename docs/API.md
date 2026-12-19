# API REST

Base : `http://localhost:8000/api/` (production : `https://api.infinia-finance.cm/api/`).
Documentation interactive générée automatiquement : **`/api/docs/`** (Swagger) et `/api/redoc/`.
Schéma OpenAPI brut : `/api/schema/`.

Format : JSON (sauf dépôts de demandes, en `multipart/form-data`). Pagination : `?page=N` (12 éléments).

## Authentification

JWT. Envoyer l'en-tête `Authorization: Bearer <access>`.
Durées : jeton d'accès 30 min, jeton de rafraîchissement 1 jour (avec rotation).

| Méthode | Route | Description |
|---|---|---|
| POST | `/auth/register/` | Création d'un compte client `{email, password, first_name, last_name, phone}` |
| POST | `/auth/login/` | `{email, password}` → `{access, refresh, user}` |
| POST | `/auth/refresh/` | `{refresh}` → nouveau `{access, refresh}` |
| GET/PATCH | `/auth/me/` | Profil de l'utilisateur connecté 🔒 |
| POST | `/auth/password/change/` | `{old_password, new_password}` 🔒 |
| POST | `/auth/password/reset/` | `{email}` → envoie un lien (réponse identique que le compte existe ou non) |
| POST | `/auth/password/reset/confirm/` | `{uid, token, password}` |

🔒 = authentification requise.

## Contenus publics (lecture seule)

| Route | Description |
|---|---|
| `GET /accueil/` | Tout le contenu de la page d'accueil en un appel |
| `GET /parametres/` | Coordonnées, slogan, mentions légales |
| `GET /epargne/`, `GET /epargne/{slug}/` | Produits d'épargne |
| `GET /credits/`, `GET /credits/{slug}/` | Produits de crédit |
| `GET /actualites/?category__slug=conseils&search=…` | Articles publiés |
| `GET /actualites/{slug}/` | Détail d'un article |
| `GET /categories/` | Catégories d'articles |
| `GET /faq/?topic=credit` | Questions fréquentes |
| `GET /agences/?city=Douala` | Agences |

## Simulateur

`POST /simulateur/`

```json
{ "amount": 500000, "duration": 12, "product": "credit-petit-commerce", "with_schedule": true }
```

Sans `product`, fournir `annual_rate`. Réponse :

```json
{
  "amount": 500000, "duration": 12, "annual_rate": 24.0,
  "monthly_payment": 47280, "total_interest": 67358, "fees": 7500,
  "total_cost": 74858, "total_repaid": 567358,
  "schedule": [{ "mois": 1, "mensualite": 47280, "interets": 10000, "capital": 37280, "restant_du": 462720 }],
  "disclaimer": "Simulation à titre indicatif, sans valeur contractuelle…"
}
```

Erreur 400 si le montant ou la durée sortent des limites du produit.

## Demandes

| Méthode | Route | Description |
|---|---|---|
| POST | `/demandes/ouverture-compte/` | Demande d'ouverture de compte (multipart) |
| POST | `/demandes/credit/` | Pré-demande de crédit (multipart) |
| POST | `/demandes/suivi/` | `{reference, phone}` → statut et historique |
| GET | `/demandes/mes-demandes/` | Demandes du client connecté 🔒 |

Exemple de pré-demande de crédit :

```bash
curl -X POST http://localhost:8000/api/demandes/credit/ \
  -F product=credit-petit-commerce -F amount=300000 -F duration=6 \
  -F purpose="Achat de tissus" -F first_name=Awa -F last_name=Ngo \
  -F phone=699000111 -F city=Douala -F activity="Couturière" -F consent=true \
  -F documents=@cni.pdf
# → 201 {"reference": "CRD-2612-A1B2C3", "status": "soumise", ...}
```

Pièces (`documents`, jusqu'à 6) : PDF, JPG ou PNG, 5 Mo maximum, contenu vérifié (signature binaire).

## Autres formulaires

| Méthode | Route | Corps |
|---|---|---|
| POST | `/contact/` | `{full_name, phone, email?, subject, message, agency?}` |
| POST | `/auth/suppression/` | `{full_name, email?, phone?, client_number?, reason?}` — demande de suppression de compte (e-mail ou téléphone obligatoire ; avec un jeton JWT, rattachée au compte connecté). Réponse : `{reference}`. Limite : scope `formulaires` |
| POST | `/newsletter/` | `{email}` |
| GET/PATCH | `/notifications/`, `/notifications/{id}/` | Notifications du client 🔒 (`{is_read: true}`) |

## Limitation de débit

| Portée | Limite |
|---|---|
| Visiteur anonyme | 120 requêtes / minute |
| Utilisateur connecté | 300 requêtes / minute |
| Formulaires publics (demandes, contact, newsletter) | 10 / heure / IP |
| Suivi de demande (`/demandes/suivi/`, actualisé automatiquement par le site) | 30 / heure / IP |
| Connexion, inscription, mot de passe | 10 / minute / IP |

Au-delà : réponse `429 Too Many Requests`.
