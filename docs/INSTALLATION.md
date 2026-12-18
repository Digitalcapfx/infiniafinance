# Installation et développement

## Prérequis

- Python 3.12 ou plus récent
- Node.js 20 ou plus récent
- (optionnel) Docker et Docker Compose
- (production) PostgreSQL 14+

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo --admin
python manage.py runserver
```

### Variables d'environnement (`backend/.env`)

| Variable | Exemple | Rôle |
|---|---|---|
| `DJANGO_SETTINGS_MODULE` | `config.settings.dev` | `dev`, `test` ou `prod` |
| `SECRET_KEY` | chaîne aléatoire de 50+ caractères | Signature des sessions et jetons. **Obligatoire en production.** |
| `DEBUG` | `True` / `False` | Jamais `True` en production |
| `ALLOWED_HOSTS` | `infinia-finance.cm,api.infinia-finance.cm` | Domaines acceptés |
| `DATABASE_URL` | `postgres://user:mdp@hote:5432/infinia` | Base de données |
| `CORS_ALLOWED_ORIGINS` | `https://infinia-finance.cm` | Origines autorisées à appeler l'API |
| `FRONTEND_URL` | `https://infinia-finance.cm` | Utilisé dans les liens des e-mails |
| `EMAIL_URL` | `smtp+tls://user:mdp@smtp.exemple.cm:587` | Serveur d'envoi (console en dev) |
| `DEFAULT_FROM_EMAIL` | `Infinia Finance SA <no-reply@…>` | Expéditeur |
| `NOTIFY_EMAIL` | `service.client@…` | Reçoit les notifications de nouvelles demandes et messages |
| `MEDIA_ROOT` | `/srv/infinia/media` | Dossier des pièces justificatives |
| `CSRF_TRUSTED_ORIGINS` | `https://api.infinia-finance.cm` | (prod) Origines de confiance du back-office |

Générer une clé secrète :

```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

### Commandes utiles

| Commande | Effet |
|---|---|
| `python manage.py seed_demo` | Charge ou met à jour les données de démonstration |
| `python manage.py seed_demo --admin` | Idem + crée `admin@` et `agent@infinia-finance.cm` |
| `python manage.py createsuperuser` | Crée un administrateur |
| `python manage.py makemigrations && python manage.py migrate` | Après modification d'un modèle |
| `python manage.py spectacular --file schema.yml` | Exporte le schéma OpenAPI |

## Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL de l'API vue par le navigateur (ex. `https://api.infinia-finance.cm/api`) |
| `API_INTERNAL_URL` | URL de l'API vue par le serveur Next.js (réseau interne) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (SEO, sitemap) |

Les variables `NEXT_PUBLIC_*` sont intégrées **au moment du build** : reconstruire après modification.

## Tests et qualité

```bash
# Backend : simulateur, demandes, upload, workflow, espace client
cd backend && DJANGO_SETTINGS_MODULE=config.settings.test python manage.py test tests

# Frontend : lint, vérification TypeScript et build
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```

## Conventions

- Code, noms de modèles et commentaires : noms métier en français quand ils décrivent le domaine
  (`demandes`, `TRANSITIONS`), conventions Django/React en anglais pour le reste.
- Une page = un dossier dans `src/app/`. Un composant interactif = un fichier dans `components/forms/`.
- Couleurs : uniquement via les variables de la charte (`text-infinia-blue`, `bg-infinia-cyan`…),
  jamais de code hexadécimal en dur dans les composants.
- Toute règle métier côté serveur ; le frontend reste une couche d'affichage.
