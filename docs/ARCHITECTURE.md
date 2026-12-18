# Architecture technique

## Vue d'ensemble

```
Navigateur (web / mobile)
        │  HTTPS
        ▼
Reverse proxy (Nginx / CDN / WAF)
   ├── /            → Next.js (rendu serveur + ISR, port 3000)
   └── /api, /backoffice_infinia, /media → Django + Gunicorn (port 8000)
                                      ├── PostgreSQL (données)
                                      ├── Stockage fichiers (pièces justificatives, hors base)
                                      └── Services externes (SMTP, SMS, Mobile Money…)
```

- **Next.js** affiche les pages. Les pages publiques sont rendues côté serveur et mises en cache
  60 secondes (ISR) : une modification dans le back-office apparaît sur le site en moins d'une minute.
  Si l'API est indisponible, les pages restent consultables (contenu de repli).
- **Django** expose une API REST (`/api/…`) et le back-office (`/backoffice_infinia/`), relayé par le site sur `infiniafinance.com/backoffice_infinia/`.
  Toute règle métier (limites de montants, calcul du simulateur, transitions de statut) est appliquée
  côté serveur : le frontend ne fait que l'afficher.

## Applications Django

| Application | Modèles | Rôle |
|---|---|---|
| `core` | `SiteSettings` (instance unique), `KeyFigure`, `Partner`, `NewsletterSubscriber`, `AuditLog`, `Notification` | Contenus transverses, journal d'audit, notifications, validation des fichiers |
| `accounts` | `User` (connexion par e-mail, champ `role`) | Authentification JWT, inscription, réinitialisation du mot de passe |
| `products` | `SavingsProduct`, `CreditProduct` | Catalogue ; `simulator.py` contient la formule de calcul |
| `demandes` | `AccountOpeningRequest`, `CreditRequest`, `RequestDocument`, `StatusHistory` | Demandes en ligne, pièces, historique ; `services.py` contient la logique métier |
| `content` | `Category`, `Article`, `FAQ` | Actualités (brouillon / publié / archivé) et FAQ |
| `agencies` | `Agency` | Annuaire avec coordonnées GPS |
| `contact` | `ContactMessage` | Formulaire de contact |

## Workflow d'une demande

```
soumise ──► en_etude ──► accord_principe ──► validee
   │           │  ▲             │
   │           ▼  │             └──► rejetee
   │       incomplete ──► rejetee
   └──► rejetee
```

Les transitions autorisées sont définies dans `apps/demandes/models.py` (`TRANSITIONS`).
Chaque changement de statut, fait par la fonction `change_status()` :

1. vérifie que la transition est autorisée ;
2. ajoute une ligne à l'historique (`StatusHistory`), visible par le client ;
3. écrit une entrée dans le journal d'audit ;
4. notifie le client (notification dans l'espace client + e-mail) s'il a un compte.

Le client suit sa demande depuis son espace client, ou sans compte via
`/suivi-demande` avec la référence (ex. `CRD-2612-A1B2C3`) et son numéro de téléphone.

## Simulateur de crédit

Amortissement à mensualités constantes :

```
M = C × t / (1 − (1 + t)^−n)        t = taux annuel / 12, n = durée en mois
```

- Frais de dossier = capital × taux de frais du produit.
- Coût total = intérêts + frais.
- Montants arrondis au franc CFA.
- Le résultat est toujours accompagné d'une mention « indicatif, sans valeur contractuelle ».

Le frontend affiche un aperçu immédiat avec la même formule, mais le chiffre qui fait foi
vient de `POST /api/simulateur/`.

## Frontend

| Dossier | Contenu |
|---|---|
| `src/app/` | Pages. Les pages publiques sont des Server Components qui appellent `lib/api.ts`. |
| `src/components/layout/` | En-tête, pied de page, logo, arborescence de navigation (`nav.ts`) |
| `src/components/home/` | Sections de la page d'accueil (« Je suis… » par métier, services numériques, chiffres, partenaires…) |
| `src/lib/metiers.ts` | Métiers de la section « Je suis… » et produits rattachés à chacun |
| `src/components/forms/` | Composants interactifs (`"use client"`) : formulaires, simulateur, espace client |
| `src/components/ui/` | Éléments réutilisables (titres de section, cartes produit…) |
| `src/lib/` | Client API, types TypeScript, formats (FCFA, dates), liste des photos |

Arborescence du site (conforme au cahier des charges §3) : Accueil, À propos, Épargne (+ fiches),
Financements (+ fiches), Services en ligne, Ouvrir un compte, Demande de crédit, Simulateur,
Actualités, Agences, Contact, FAQ, Suivi de demande, Espace client, Mentions légales, Crédits photos.
