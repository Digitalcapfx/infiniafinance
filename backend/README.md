# Backend – API Django Infinia Finance

Voir le [README principal](../README.md) et [docs/INSTALLATION.md](../docs/INSTALLATION.md).

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && cp .env.example .env
python manage.py migrate && python manage.py seed_demo --admin
python manage.py runserver
```
