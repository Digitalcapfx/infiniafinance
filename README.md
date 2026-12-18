# Infinia Finance SA – Plateforme web de microfinance

Site institutionnel, services en ligne, espace client et back-office d'**Infinia Finance SA**,
établissement de microfinance de deuxième catégorie au Cameroun.

> *Avec Infinia Finance, osez plus grand.*

| Couche | Technologie |
|---|---|
| Frontend | **Next.js 15** (App Router, TypeScript, Tailwind CSS v4) |
| Backend / API | **Django 5.2** + Django REST Framework, JWT (SimpleJWT), OpenAPI (drf-spectacular) |
| Base de données | SQLite en développement, **PostgreSQL** en production |
| Back-office | Administration Django aux couleurs d'Infinia, avec tableau de bord (`/backoffice_infinia/`) |

## Démarrage rapide (développement)

Prérequis : Python 3.12+, Node.js 20+.

```bash
# 1. API Django
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo --admin     # données de démonstration + comptes admin/agent
python manage.py runserver             # http://localhost:8000

# 2. Site Next.js (autre terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev                            # http://localhost:3000
```

| Adresse | Contenu |
|---|---|
| http://localhost:3000 | Site public et espace client |
| http://localhost:8000/backoffice_infinia/ | Back-office (admin@infinia-finance.cm / `Infinia@Admin2026`) |
| http://localhost:8000/api/docs/ | Documentation interactive de l'API (Swagger) |

⚠️ Les comptes et toutes les données de démonstration (taux, agences, téléphones) sont **fictifs** :
à remplacer avant la mise en production.

Avec Docker : `docker compose up --build`, puis
`docker compose exec backend python manage.py seed_demo --admin`.

## Structure du dépôt

```
infinia-finance/
├── backend/                 API Django
│   ├── config/              paramètres (base, dev, test, prod) et routage
│   ├── apps/
│   │   ├── core/            paramètres du site, chiffres clés, partenaires, newsletter,
│   │   │                    journal d'audit, notifications, contrôle des fichiers
│   │   ├── accounts/        utilisateurs, rôles (client/agent/admin), JWT, mot de passe
│   │   ├── products/        produits d'épargne et de crédit, simulateur
│   │   ├── demandes/        ouverture de compte, pré-demande de crédit, workflow, suivi
│   │   ├── content/         actualités, catégories, FAQ
│   │   ├── agencies/        annuaire des agences
│   │   └── contact/         messages du formulaire de contact
│   ├── templates/admin/     personnalisation du back-office (en-tête, tableau de bord)
│   ├── static/infinia-admin/ thème du back-office (CSS, logo)
│   └── tests/               tests automatisés
├── frontend/                Site Next.js
│   ├── public/brand/        logos détourés (fond transparent)
│   ├── public/images/       photos des travailleurs de l'informel
│   └── src/
│       ├── app/             pages (une route = un dossier)
│       ├── components/      layout, ui, home, forms
│       └── lib/             client API, types, formats, constantes
├── docs/                    documentation détaillée
└── docker-compose.yml
```

## Documentation

| Document | Pour qui | Contenu |
|---|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Développeurs | Architecture, modèles de données, workflow des demandes |
| [docs/INSTALLATION.md](docs/INSTALLATION.md) | Développeurs | Installation détaillée, variables d'environnement, tests |
| [docs/API.md](docs/API.md) | Développeurs, intégrateurs | Liste des points d'accès REST et exemples |
| [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md) | Développeurs, designers | Application de la charte : couleurs, polices, logo, photos |
| [docs/MOBILE-HORS-LIGNE.md](docs/MOBILE-HORS-LIGNE.md) | Développeurs, exploitants | Mobile first, application installable (PWA), fonctionnement hors ligne |
| [docs/BACK-OFFICE.md](docs/BACK-OFFICE.md) | Administrateurs, agents | Guide d'utilisation du back-office |
| [docs/SECURITE.md](docs/SECURITE.md) | RSSI, exploitants | Mesures de sécurité et points à compléter |
| [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md) | Exploitants | Mise en production, sauvegardes, restauration |

## Tests

```bash
cd backend && DJANGO_SETTINGS_MODULE=config.settings.test python manage.py test tests
cd frontend && npm run lint && npm run build
```
