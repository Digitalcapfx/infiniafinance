from django.db import migrations, models

ANCIEN = "+237 6 99 00 00 00"
NOUVEAU = "+237 6 93 55 56 63"


def remplacer(apps, schema_editor):
    """Met à jour les données déjà en base ; un numéro personnalisé au back-office est conservé."""
    SiteSettings = apps.get_model("core", "SiteSettings")
    SiteSettings.objects.filter(phone=ANCIEN).update(phone=NOUVEAU)
    SiteSettings.objects.filter(whatsapp=ANCIEN).update(whatsapp=NOUVEAU)
    apps.get_model("agencies", "Agency").objects.filter(phone=ANCIEN).update(phone=NOUVEAU)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0003_slogan"),
        ("agencies", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="sitesettings",
            name="phone",
            field=models.CharField(default=NOUVEAU, max_length=40, verbose_name="téléphone"),
        ),
        migrations.AlterField(
            model_name="sitesettings",
            name="whatsapp",
            field=models.CharField(blank=True, default=NOUVEAU, max_length=40),
        ),
        migrations.RunPython(remplacer, migrations.RunPython.noop),
    ]
