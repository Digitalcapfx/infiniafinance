# Déploiement, exploitation et sauvegardes

## Environnements

| Environnement | Paramètres Django | Base |
|---|---|---|
| Développement | `config.settings.dev` | SQLite |
| Recette | `config.settings.prod` + domaine de recette | PostgreSQL dédiée |
| Production | `config.settings.prod` | PostgreSQL |

## Déploiement avec Docker

```bash
cp backend/.env.example backend/.env      # adapter les valeurs
export SECRET_KEY=... POSTGRES_PASSWORD=...
docker compose up -d --build
docker compose exec backend python manage.py createsuperuser
```

Mettre un reverse proxy (Nginx, Caddy, Traefik) devant avec un certificat TLS :

```nginx
server {
    server_name infinia-finance.cm;
    location / { proxy_pass http://127.0.0.1:3000; }
    # Service worker (mode hors ligne) : ne jamais le mettre en cache côté proxy
    location = /sw.js { proxy_pass http://127.0.0.1:3000; add_header Cache-Control "no-cache" always; }
}
server {
    server_name api.infinia-finance.cm;
    client_max_body_size 32m;
    # Fichiers renommés avec une empreinte (ManifestStaticFilesStorage) : cache long sans risque.
    location /static/ { alias /srv/infinia/staticfiles/; expires 1y; add_header Cache-Control "public, immutable"; }
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    # Ne PAS exposer /media/demandes/ publiquement (pièces d'identité)
}
```

## Checklist de mise en production

- [ ] `DEBUG=False`, `SECRET_KEY` unique, `ALLOWED_HOSTS` et `CORS_ALLOWED_ORIGINS` limités au domaine
- [ ] `python manage.py check --deploy` sans avertissement bloquant
- [ ] Données de démonstration remplacées (taux, agences, téléphones, chiffres clés, articles)
- [ ] Comptes de démonstration supprimés
- [ ] SMTP configuré et testé (réinitialisation de mot de passe, notifications)
- [ ] Sauvegardes automatiques en place et restauration testée
- [ ] Points de [SECURITE.md](SECURITE.md) « À compléter » traités

## Sauvegardes

Deux éléments à sauvegarder : **la base PostgreSQL** et **le dossier des médias** (pièces).

```bash
# Sauvegarde quotidienne chiffrée (cron 02:00)
pg_dump -Fc -h localhost -U infinia infinia | gpg --encrypt -r exploitation@infinia-finance.cm \
  > /backup/infinia-$(date +%F).dump.gpg
tar czf - /srv/infinia/media | gpg --encrypt -r exploitation@infinia-finance.cm \
  > /backup/media-$(date +%F).tgz.gpg
```

Conserver 30 sauvegardes quotidiennes et 12 mensuelles, dont une copie hors site.

## Restauration (à tester chaque trimestre)

```bash
gpg --decrypt infinia-2026-12-18.dump.gpg > infinia.dump
pg_restore --clean --if-exists -d infinia infinia.dump
gpg --decrypt media-2026-12-18.tgz.gpg | tar xzf - -C /
```

## Mise à jour de l'application

```bash
git pull
docker compose up -d --build     # les migrations s'appliquent au démarrage du backend
```

## Mode hors ligne (PWA)

Le site s'installe sur téléphone et reste consultable sans réseau : voir
[MOBILE-HORS-LIGNE.md](MOBILE-HORS-LIGNE.md). En production, il exige **HTTPS** et `/sw.js`
ne doit pas être mis en cache par le proxy ou le CDN.
