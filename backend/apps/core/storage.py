"""
Stockage des fichiers statiques avec numéro de version automatique.

Objectif : après une mise à jour du back-office (CSS, JS, images du thème), le navigateur
charge la nouvelle version tout seul, sans « Ctrl + Maj + R ».

- Développement : ``VersionedStaticFilesStorage`` ajoute ``?v=<date de modification>`` à
  chaque URL ; dès qu'un fichier change, son adresse change.
- Production : ``ManifestStaticFilesStorage`` (Django) renomme les fichiers avec une
  empreinte de leur contenu lors de ``collectstatic`` (ex. ``theme.3f2a9c1b.css``), ce qui
  permet aussi à nginx de les mettre en cache longtemps.
"""
from os.path import getmtime

from django.contrib.staticfiles import finders
from django.contrib.staticfiles.storage import StaticFilesStorage


class VersionedStaticFilesStorage(StaticFilesStorage):
    def url(self, name):
        url = super().url(name)
        path = finders.find(name)
        if isinstance(path, str):
            try:
                return f"{url}?v={int(getmtime(path))}"
            except OSError:
                pass
        return url
