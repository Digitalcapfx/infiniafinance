from django.db import models


class Agency(models.Model):
    """Annuaire des agences (CDC §4.8)."""

    name = models.CharField("nom", max_length=120)
    city = models.CharField("ville", max_length=80, db_index=True)
    district = models.CharField("quartier", max_length=120, blank=True)
    address = models.CharField("adresse", max_length=255)
    phone = models.CharField("téléphone", max_length=40)
    email = models.EmailField(blank=True)
    opening_hours = models.CharField("horaires", max_length=160, default="Lun – Ven : 7h30 – 17h ; Sam : 8h – 13h")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_head_office = models.BooleanField("siège", default=False)
    is_active = models.BooleanField("active", default=True)

    class Meta:
        ordering = ["-is_head_office", "city", "name"]
        verbose_name = "agence"

    def __str__(self):
        return f"{self.name} ({self.city})"
