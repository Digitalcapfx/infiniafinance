"""Charge des données de démonstration : produits, agences, articles, FAQ, chiffres clés.

    python manage.py seed_demo            # ajoute / met à jour
    python manage.py seed_demo --admin    # crée aussi admin@infinia-finance.cm / agent

Toutes les valeurs (taux, montants, adresses, téléphones) sont FICTIVES et doivent être
remplacées par les données validées par Infinia Finance SA avant la mise en production.
"""
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.agencies.models import Agency
from apps.content.models import FAQ, Article, Category
from apps.core.models import KeyFigure, Partner, SiteSettings
from apps.products.models import CreditProduct, SavingsProduct

SAVINGS = [
    dict(name="Épargne classique", icon="piggy", tagline="Un compte sûr pour faire fructifier vos économies",
         description="Le compte d'épargne de référence pour constituer une réserve, préparer un projet et "
                     "accéder ensuite à nos financements.",
         min_deposit=10_000, interest_rate=3.5, duration="Sans limite", withdrawals="Retraits libres en agence",
         target="Particuliers, salariés, commerçants",
         conditions="Pièce d'identité valide, photo, justificatif de domicile.",
         advantages=["Rémunération annuelle", "Aucuns frais de tenue de compte", "Porte d'entrée vers le crédit"]),
    dict(name="Épargne journalière", icon="calendar", tagline="Notre agent passe chaque jour à votre étal",
         description="Pensée pour l'économie informelle : un collecteur Infinia passe sur votre lieu de travail "
                     "(marché, atelier, boutique) pour recevoir vos versements, même modestes.",
         min_deposit=500, interest_rate=0, duration="Cycle de 31 jours renouvelable",
         withdrawals="En fin de cycle ou en cas d'urgence",
         target="Couturières, commerçantes, bayam-sellam, pousseurs, artisans",
         conditions="Pièce d'identité, activité exercée dans une zone desservie.",
         advantages=["Collecte sur votre lieu de travail", "Dès 500 FCFA par jour",
                     "Carnet de suivi et SMS de confirmation", "Historique utilisé pour accéder au crédit"]),
    dict(name="Dépôt à terme", icon="lock", tagline="Bloquez, sécurisez, gagnez plus",
         description="Placez une somme pour une durée déterminée et bénéficiez d'un taux garanti.",
         min_deposit=500_000, interest_rate=5.5, duration="6 à 36 mois",
         withdrawals="À l'échéance (retrait anticipé possible avec pénalités)",
         target="Particuliers, entreprises, associations",
         conditions="Être titulaire d'un compte Infinia.",
         advantages=["Taux garanti à la souscription", "Intérêts versés à l'échéance", "Peut servir de garantie"]),
    dict(name="Épargne junior", icon="child", tagline="L'avenir de vos enfants commence aujourd'hui",
         description="Ouvrez un compte au nom de votre enfant pour préparer ses études et ses projets.",
         min_deposit=5_000, interest_rate=4.0, duration="Jusqu'aux 18 ans de l'enfant",
         withdrawals="Par le représentant légal", target="Enfants de 0 à 17 ans",
         conditions="Acte de naissance, pièce d'identité du parent.",
         advantages=["Taux bonifié", "Versements libres", "Idéal pour la rentrée scolaire"]),
    dict(name="Épargne étudiant", icon="school", tagline="Gérez votre budget pendant vos études",
         description="Un compte simple et sans frais pour les étudiants, avec accès au Mobile Banking.",
         min_deposit=2_000, interest_rate=3.0, duration="Pendant la durée des études",
         withdrawals="Retraits libres", target="Étudiants de 18 à 30 ans",
         conditions="Carte d'étudiant ou certificat de scolarité, pièce d'identité.",
         advantages=["Sans frais de tenue", "Mobile Banking inclus", "Accès au crédit scolaire"]),
]

DOCS = ["Pièce d'identité (CNI ou passeport)", "Photo d'identité", "Plan de localisation du domicile",
        "Justificatif d'activité ou de revenus"]

CREDITS = [
    dict(name="Crédit petit commerce", icon="store", tagline="Renforcez votre stock, développez votre activité",
         description="Le financement des activités génératrices de revenus : achat de marchandises, machine à "
                     "coudre, pousse-pousse, congélateur, étal… Remboursement adapté à vos recettes.",
         target="Commerçantes, couturières, pousseurs, bayam-sellam, artisans",
         eligibility="Activité exercée depuis au moins 6 mois ; 3 mois d'épargne journalière recommandés.",
         min_amount=50_000, max_amount=2_000_000, min_duration=3, max_duration=18, interest_rate=24, fees_rate=1.5,
         guarantees="Caution solidaire ou aval, épargne nantie (10 %).",
         advantages=["Réponse sous 72 h", "Remboursement journalier, hebdomadaire ou mensuel",
                     "Accompagnement par un conseiller terrain"]),
    dict(name="Crédit fonctionnaire", icon="briefcase", tagline="Votre salaire, votre garantie",
         description="Prêt personnel pour les agents de l'État et salariés domiciliant leur salaire chez Infinia.",
         target="Fonctionnaires et salariés du privé",
         eligibility="Domiciliation du salaire ; quotité cessible respectée.",
         min_amount=100_000, max_amount=10_000_000, min_duration=6, max_duration=60, interest_rate=14, fees_rate=1,
         guarantees="Domiciliation irrévocable du salaire, assurance décès-invalidité.",
         advantages=["Taux préférentiel", "Prélèvement automatique", "Déblocage rapide"]),
    dict(name="Crédit PME", icon="building", tagline="Financez la croissance de votre entreprise",
         description="Fonds de roulement, investissement ou préfinancement de marchés pour les TPE et PME.",
         target="TPE, PME, GIC et coopératives",
         eligibility="Entreprise formalisée, 1 an d'activité minimum, états financiers ou relevés.",
         min_amount=500_000, max_amount=50_000_000, min_duration=6, max_duration=48, interest_rate=16, fees_rate=1.5,
         guarantees="Nantissement, hypothèque ou caution selon le montant.",
         advantages=["Étude personnalisée", "Différé possible", "Accompagnement en gestion"]),
    dict(name="Crédit agricole", icon="leaf", tagline="Semez aujourd'hui, récoltez demain",
         description="Intrants, petits équipements et préfinancement de campagne avec remboursement à la récolte.",
         target="Agriculteurs, éleveurs, GIC agricoles",
         eligibility="Exploitation identifiée, plan de campagne.",
         min_amount=100_000, max_amount=15_000_000, min_duration=3, max_duration=24, interest_rate=15, fees_rate=1,
         guarantees="Caution solidaire du groupement, warrantage.",
         advantages=["Échéancier saisonnier", "Différé jusqu'à la récolte", "Appui technique partenaire"]),
    dict(name="Crédit équipement", icon="tools", tagline="Le bon outil pour gagner plus",
         description="Achat de matériel professionnel : moto-taxi, machine, groupe électrogène, véhicule utilitaire.",
         target="Artisans, transporteurs, commerçants",
         eligibility="Facture pro forma du fournisseur ; apport personnel de 20 %.",
         min_amount=200_000, max_amount=20_000_000, min_duration=6, max_duration=36, interest_rate=17, fees_rate=1.5,
         guarantees="Gage sur le matériel financé.",
         advantages=["Paiement direct au fournisseur", "Matériel servant de garantie"]),
    dict(name="Crédit scolaire", icon="school", tagline="La rentrée sans stress",
         description="Frais de scolarité, fournitures et uniformes, remboursables sur 10 mois.",
         target="Parents, étudiants",
         eligibility="Compte Infinia ouvert depuis 3 mois.",
         min_amount=50_000, max_amount=3_000_000, min_duration=3, max_duration=10, interest_rate=12, fees_rate=0.5,
         guarantees="Épargne nantie ou domiciliation de revenus.",
         advantages=["Taux réduit", "Paiement direct à l'établissement possible"]),
    dict(name="Crédit immobilier", icon="home", tagline="Construisez, rénovez, devenez propriétaire",
         description="Achat de terrain, construction ou amélioration de l'habitat par tranches.",
         target="Particuliers et salariés",
         eligibility="Titre foncier ou attestation de propriété ; revenus réguliers.",
         min_amount=1_000_000, max_amount=100_000_000, min_duration=12, max_duration=180, interest_rate=13, fees_rate=1,
         guarantees="Hypothèque de premier rang, assurance.",
         advantages=["Déblocage par tranches", "Durée jusqu'à 15 ans", "Accompagnement technique"]),
]

AGENCIES = [
    dict(name="Siège – Douala Akwa", city="Douala", district="Akwa", address="Boulevard de la Liberté, Akwa",
         phone="+237 6 99 00 00 00", is_head_office=True, latitude=4.0503, longitude=9.6982),
    dict(name="Agence Douala Marché Central", city="Douala", district="Marché Central",
         address="Face entrée principale du Marché Central", phone="+237 6 99 00 00 01", latitude=4.0469, longitude=9.7068),
    dict(name="Agence Douala Bonabéri", city="Douala", district="Bonabéri", address="Carrefour Ancienne Route",
         phone="+237 6 99 00 00 02", latitude=4.0720, longitude=9.6640),
    dict(name="Agence Yaoundé Mokolo", city="Yaoundé", district="Mokolo", address="Marché Mokolo, entrée Elig-Edzoa",
         phone="+237 6 99 00 00 03", latitude=3.8770, longitude=11.5020),
    dict(name="Agence Bafoussam", city="Bafoussam", district="Marché A", address="Avenue du Marché A",
         phone="+237 6 99 00 00 04", latitude=5.4778, longitude=10.4176),
]

ARTICLES = [
    ("Couturières : comment l'épargne journalière finance une nouvelle machine", "Finance inclusive",
     "/images/informel/couturiere-atelier.webp",
     "Avec 1 000 FCFA mis de côté chaque jour, une couturière peut constituer en quelques mois l'apport "
     "nécessaire à un crédit équipement."),
    ("Pousseurs et transporteurs : sécuriser ses recettes au quotidien", "Conseils",
     "/images/informel/pousseur-douala.webp",
     "Les recettes en espèces sont exposées au vol et aux dépenses imprévues. Voici trois réflexes simples."),
    ("Bayam-sellam : bien calculer sa marge avant d'emprunter", "Financement",
     "/images/informel/bayam-sellam-plantain.webp",
     "Avant de demander un crédit petit commerce, connaître sa marge réelle permet de choisir le bon montant."),
]

FAQS = [
    ("compte", "Quelles pièces faut-il pour ouvrir un compte ?",
     "Une pièce d'identité valide (CNI, passeport ou récépissé), une photo d'identité et un plan de localisation. "
     "Pour une entreprise : registre de commerce, statuts et NIU."),
    ("compte", "Puis-je commencer ma demande en ligne ?",
     "Oui. Remplissez le formulaire « Ouvrir un compte », joignez vos pièces, puis finalisez en agence."),
    ("epargne", "Comment fonctionne l'épargne journalière ?",
     "Un collecteur Infinia passe sur votre lieu de travail. Vous versez le montant de votre choix, dès 500 FCFA, "
     "et recevez une confirmation."),
    ("credit", "Le résultat du simulateur est-il garanti ?",
     "Non. La simulation est indicative ; le taux et l'accord définitifs dépendent de l'étude de votre dossier."),
    ("credit", "En combien de temps ma demande est-elle traitée ?",
     "Le crédit petit commerce reçoit une réponse sous 72 h ouvrées après réception du dossier complet."),
    ("digital", "Comment suivre ma demande ?",
     "Avec la référence reçue et votre numéro de téléphone, dans la rubrique « Suivre ma demande » ou depuis "
     "votre espace client."),
]


# Partenaires figurant sur la brochure commerciale (logos : frontend/public/partners/).
PARTNERS = [
    ("Western Union", "transfert"), ("MoneyGram", "transfert"), ("Ria", "transfert"),
    ("Wafacash", "transfert"), ("MTN Mobile Money", "paiement"), ("Orange Money", "paiement"),
    ("GIMAC", "paiement"), ("Canal+", "paiement"), ("SOCADEL", "paiement"), ("Camwater", "paiement"),
    ("DGI", "institution"), ("GAJO", "transfert"),
]


class Command(BaseCommand):
    help = "Charge des données de démonstration (fictives)."

    def add_arguments(self, parser):
        parser.add_argument("--admin", action="store_true", help="Crée un compte administrateur et un agent.")
        parser.add_argument("--demandes", action="store_true",
                            help="Crée des demandes fictives (30 derniers jours) pour le tableau de bord.")

    def handle(self, *args, **opts):
        SiteSettings.load()
        for i, (value, label) in enumerate([("25 000+", "clients accompagnés"), ("5", "agences au Cameroun"),
                                            ("12 Mds", "FCFA de crédits octroyés"), ("72 h", "pour une réponse crédit")]):
            KeyFigure.objects.update_or_create(label=label, defaults={"value": value, "order": i})
        for i, d in enumerate(SAVINGS):
            SavingsProduct.objects.update_or_create(name=d["name"], defaults={**d, "order": i})
        for i, d in enumerate(CREDITS):
            CreditProduct.objects.update_or_create(name=d["name"], defaults={**d, "order": i, "required_documents": DOCS})
        for d in AGENCIES:
            Agency.objects.update_or_create(name=d["name"], defaults=d)
        for name in ["Technologie", "Financement", "Conseils", "Entreprise", "Partenariat", "Finance inclusive"]:
            Category.objects.get_or_create(name=name)
        for i, (title, cat, img, excerpt) in enumerate(ARTICLES):
            Article.objects.update_or_create(title=title, defaults=dict(
                category=Category.objects.get(name=cat), image_url=img, excerpt=excerpt,
                content=excerpt + "\n\nCet article de démonstration est à remplacer par un contenu rédigé par "
                                  "l'équipe communication d'Infinia Finance SA.",
                status=Article.Status.PUBLIE, published_at=timezone.now() - timedelta(days=i * 6)))
        for i, (topic, q, a) in enumerate(FAQS):
            FAQ.objects.update_or_create(question=q, defaults=dict(topic=topic, answer=a, order=i))
        for i, (name, kind) in enumerate(PARTNERS):
            Partner.objects.update_or_create(name=name, defaults={"kind": kind, "order": i})

        if opts["admin"]:
            if not User.objects.filter(email="admin@infinia-finance.cm").exists():
                User.objects.create_superuser("admin@infinia-finance.cm", "Infinia@Admin2026", first_name="Admin")
            if not User.objects.filter(email="agent@infinia-finance.cm").exists():
                User.objects.create_user("agent@infinia-finance.cm", "Infinia@Agent2026", first_name="Agent",
                                         role=User.Role.AGENT, is_staff=True)
            self.stdout.write(self.style.WARNING(
                "Comptes de démo créés (admin@ / agent@infinia-finance.cm). CHANGEZ LES MOTS DE PASSE."))
        if opts["demandes"]:
            self._demandes()
        self.stdout.write(self.style.SUCCESS("Données de démonstration chargées."))

    def _demandes(self):
        """Dossiers fictifs, clairement marqués DEMO, pour illustrer le back-office."""
        import random

        from apps.demandes.models import AccountOpeningRequest, CreditRequest, Status, StatusHistory

        if CreditRequest.objects.filter(agent_notes__startswith="[DEMO]").exists():
            return
        rnd = random.Random(42)
        prenoms = ["Awa", "Brigitte", "Clarisse", "Mireille", "Jean", "Paul", "Ibrahim", "Esther", "Joseph", "Nadège"]
        noms = ["Ngo Bassa", "Mbarga", "Fotso", "Nkongo", "Tchoupo", "Abena", "Moussa", "Kamga", "Eto'o", "Ndjock"]
        metiers = ["Couturière", "Commerçante", "Pousseur", "Bayam-sellam", "Vendeur ambulant", "Coiffeuse",
                   "Menuisier", "Restauratrice"]
        villes = ["Douala", "Douala", "Yaoundé", "Bafoussam"]
        statuts = [Status.SOUMISE] * 5 + [Status.EN_ETUDE] * 3 + [Status.INCOMPLETE, Status.ACCORD, Status.ACCORD,
                                                                   Status.VALIDEE, Status.VALIDEE, Status.REJETEE]
        produits = list(CreditProduct.objects.all())
        now = timezone.now()
        for i in range(38):
            p = rnd.choice(produits[:3] + [produits[0]] * 3)
            amount = rnd.randrange(p.min_amount, min(p.max_amount, 3_000_000) + 1, 50_000)
            c = CreditRequest.objects.create(
                product=p, amount=amount, duration=rnd.randint(p.min_duration, p.max_duration),
                purpose="Renforcement du stock et achat de matériel", first_name=rnd.choice(prenoms),
                last_name=rnd.choice(noms), phone=f"6{rnd.randint(50000000, 99999999)}", city=rnd.choice(villes),
                activity=rnd.choice(metiers), consent=True, status=rnd.choice(statuts),
                agent_notes="[DEMO] dossier fictif")
            CreditRequest.objects.filter(pk=c.pk).update(created_at=now - timedelta(days=rnd.randint(0, 29),
                                                                                    hours=rnd.randint(0, 9)))
            StatusHistory.objects.create(credit_request=c, status=c.status, comment="Démonstration")
        for i in range(16):
            a = AccountOpeningRequest.objects.create(
                account_type=rnd.choice(["particulier"] * 4 + ["entreprise", "junior"]),
                first_name=rnd.choice(prenoms), last_name=rnd.choice(noms), phone=f"6{rnd.randint(50000000, 99999999)}",
                city=rnd.choice(villes), activity=rnd.choice(metiers), consent=True, status=rnd.choice(statuts),
                agent_notes="[DEMO] dossier fictif")
            AccountOpeningRequest.objects.filter(pk=a.pk).update(created_at=now - timedelta(days=rnd.randint(0, 29)))
            StatusHistory.objects.create(account_request=a, status=a.status, comment="Démonstration")
        self.stdout.write(self.style.WARNING("54 demandes fictives créées (notes internes « [DEMO] »)."))
