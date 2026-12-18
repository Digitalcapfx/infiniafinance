from django.conf import settings
from django.db import models
from django.utils import timezone
from django.utils.text import slugify

from apps.core.models import TimeStampedModel


class Category(models.Model):
    """Catégories du CDC §4.7 : Technologie, Financement, Conseils, Entreprise, Partenariat, Finance inclusive."""

    name = models.CharField("nom", max_length=80, unique=True)
    slug = models.SlugField(unique=True, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "catégorie"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.slug = self.slug or slugify(self.name)
        super().save(*args, **kwargs)


class ArticleQuerySet(models.QuerySet):
    def published(self):
        return self.filter(status=Article.Status.PUBLIE, published_at__lte=timezone.now())


class Article(TimeStampedModel):
    class Status(models.TextChoices):
        BROUILLON = "brouillon", "Brouillon"
        PUBLIE = "publie", "Publié"
        ARCHIVE = "archive", "Archivé"

    title = models.CharField("titre", max_length=200)
    slug = models.SlugField(unique=True, max_length=220, blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="articles", verbose_name="catégorie")
    excerpt = models.TextField("résumé", max_length=400)
    content = models.TextField("contenu", help_text="Texte brut ; une ligne vide sépare les paragraphes.")
    image = models.ImageField(upload_to="actualites/", blank=True)
    image_url = models.CharField("image (chemin public)", max_length=255, blank=True,
                                 help_text="Alternative à l'upload, ex. /images/informel/couturiere.webp")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                               verbose_name="auteur")
    author_name = models.CharField("signature", max_length=120, default="Rédaction Infinia")
    status = models.CharField("statut", max_length=12, choices=Status.choices, default=Status.BROUILLON)
    published_at = models.DateTimeField("date de publication", default=timezone.now)

    objects = ArticleQuerySet.as_manager()

    class Meta:
        ordering = ["-published_at"]
        verbose_name = "article"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        self.slug = self.slug or slugify(self.title)[:220]
        super().save(*args, **kwargs)


class FAQ(models.Model):
    class Topic(models.TextChoices):
        COMPTE = "compte", "Ouverture de compte"
        EPARGNE = "epargne", "Épargne"
        CREDIT = "credit", "Crédit"
        DIGITAL = "digital", "Services numériques"
        GENERAL = "general", "Général"

    question = models.CharField(max_length=255)
    answer = models.TextField("réponse")
    topic = models.CharField("thème", max_length=12, choices=Topic.choices, default=Topic.GENERAL)
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField("publiée", default=True)

    class Meta:
        ordering = ["topic", "order"]
        verbose_name = "question fréquente"
        verbose_name_plural = "FAQ"

    def __str__(self):
        return self.question
