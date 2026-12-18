# Guide du back-office

Adresse : `https://<domaine-api>/backoffice/` (en local : http://localhost:8000/backoffice/).

## Apparence (thème Infinia)

Le back-office est personnalisé aux couleurs de la charte :

- en-tête blanc avec le logo (règle de la charte : logo sur fond clair), recherche rapide d'un
  dossier de crédit (référence, nom, téléphone) et menu utilisateur (rôle, voir le site,
  mot de passe, déconnexion) ;
- menu latéral bleu nuit avec une icône par rubrique, dans l'ordre métier : demandes, messages,
  produits, contenus, agences, paramètres, utilisateurs ;
- tableau de bord : bandeau d'accueil avec raccourci « Traiter les crédits », 6 indicateurs
  cliquables (nouveaux crédits, crédits en cours, montant demandé, ouvertures de compte,
  messages non traités, abonnés newsletter ; point orange lorsqu'une action est attendue),
  tableau « Crédits à traiter » et « Mes actions récentes » ;
- **mise à jour automatique des données, sur toutes les pages** (vérification toutes les 60 s et
  au retour sur l'onglet) :
  - tableau de bord : indicateurs et « Crédits à traiter » remplacés sur place, sans rechargement ;
  - listes : si les données ont changé, la page se recharge seule (message « Liste mise à jour »),
    sauf si des cases sont cochées, une action choisie ou une saisie en cours : le rechargement
    attend que l'utilisateur ait fini ;
  - fiches : si le dossier a été modifié par un collègue, la fiche se recharge seule quand rien n'a
    été touché ; si une saisie est en cours, un bandeau orange prévient (« Recharger la fiche »)
    et rien n'est écrasé ;
- **mise à jour automatique du thème** : les fichiers CSS/JS sont versionnés (`?v=…` en
  développement, nom avec empreinte en production), le navigateur prend donc la nouvelle version
  tout seul après une modification, sans « Ctrl + Maj + R » ;
- statuts des demandes affichés en badges de couleur dans les listes ;
- page de connexion en deux parties : photo d’une couturière et formulaire ; bouton « œil » pour
  afficher le mot de passe saisi (connexion, changement de mot de passe, utilisateurs) ;
- polices Michroma (titres) et Montserrat (texte) ; thème sombre désactivé ;
- **utilisable sur téléphone et tablette (mobile first)** :
  - jusqu'à 1024 px : en-tête compact (bouton menu, logo, loupe, avatar, déconnexion) ; le menu
    latéral devient un tiroir qui s'ouvre avec le bouton ☰ et se ferme avec ✕, un appui à côté ou
    la touche Échap ; il reprend en haut le nom et le rôle de l'utilisateur, et en bas « Voir le
    site » et « Mot de passe » ; la loupe déplie la recherche de dossier ;
  - jusqu'à 767 px : les listes et le tableau « Crédits à traiter » s'affichent en cartes (une
    carte par dossier, libellé de colonne à gauche, valeur à droite) ; les filtres sont repliés
    derrière un bouton « Filtres » (avec le nombre de filtres actifs) ; les champs des fiches
    prennent toute la largeur, en 16 px pour éviter le zoom automatique d'iOS ; les boutons
    d'enregistrement sont empilés en bas de la fiche ; les tableaux d'historique défilent
    horizontalement dans leur cadre ; la page de connexion n'affiche que le formulaire ;
  - aucune page ne déborde en largeur sur un écran de 390 px ; l'affichage sur ordinateur est
    inchangé.

Fichiers concernés :

| Fichier | Rôle |
|---|---|
| `backend/templates/admin/base_site.html` | En-tête, logo, recherche, menu utilisateur, pied de page, chargement du thème |
| `backend/templates/admin/nav_sidebar.html` | Menu latéral avec icônes (et, sur mobile, en-tête et pied du tiroir) |
| `backend/templates/admin/index.html` | Tableau de bord d'accueil |
| `backend/templates/admin/infinia/dashboard.html` | Ancien bloc d'indicateurs (conservé, réutilisé pour le calcul) |
| `backend/apps/core/templatetags/infinia_admin.py` | Calcul des indicateurs (`infinia_dashboard`, `infinia_kpis`) |
| `backend/apps/core/templatetags/infinia_theme.py` | Icônes (Lucide, licence ISC), dossiers récents, badges de statut, ordre du menu |
| `backend/static/infinia-admin/admin.css` | Couleurs, typographie, formes (base) |
| `backend/static/infinia-admin/theme.css` | Mise en page : en-tête, menu, tableau de bord, listes, connexion |
| `backend/static/infinia-admin/mobile.css` | Adaptation téléphone / tablette : tiroir de menu, en-tête compact, cartes, filtres, fiches |
| `backend/static/infinia-admin/mobile.js` | Tiroir de menu, loupe, libellés des cartes (refaits après chaque actualisation automatique), bouton « Filtres » |
| `backend/static/infinia-admin/statuts.js` | Badges de couleur des statuts dans les listes |
| `backend/static/infinia-admin/mise-a-jour.js` | Mise à jour automatique : tableau de bord, listes, fiches |
| `backend/apps/core/storage.py` | Versionnement des fichiers statiques en développement (`STORAGES` dans `settings/dev.py` ; `ManifestStaticFilesStorage` en production) |
| `backend/static/infinia-admin/mot-de-passe.js` | Bouton « œil » pour afficher / masquer les mots de passe |
| `backend/static/infinia-admin/login.webp` | Photo de la page de connexion |
| `backend/static/infinia-admin/logo.png` | Logo sur fond transparent |

Pour ajouter une icône à un nouveau modèle : compléter `MODEL_ICONS` dans `infinia_theme.py`
(nom du modèle en minuscules → nom d'icône de `ICONS`). En production, lancer
`python manage.py collectstatic` après toute modification du thème.

## Rôles

| Rôle | Accès |
|---|---|
| **Administrateur** | Tout : contenus, produits, utilisateurs, paramètres, journal d'audit |
| **Agent habilité** | Traitement des demandes et des messages (droits à attribuer via « Groupes ») |
| **Client** | Aucun accès au back-office ; uniquement l'espace client du site |

Créer un agent : *Utilisateurs → Ajouter*, rôle « Agent habilité », cocher « Statut équipe »,
puis lui donner les permissions (ou un groupe « Agents ») sur *Demandes* et *Messages de contact*.

## Traiter une demande (compte ou crédit)

1. *Demandes → Pré-demandes de crédit* (ou *Demandes d'ouverture de compte*).
2. Filtrer par statut « Dossier déposé ». Ouvrir la demande.
3. Consulter les pièces jointes (section *Pièces justificatives*).
4. Renseigner *Agent en charge*, les *Notes internes* (jamais visibles par le client) et, si besoin,
   le *Message au client*. Enregistrer.
5. Changer le statut : revenir à la liste, cocher la demande, choisir l'action
   « Passer au statut : … » et cliquer sur *Envoyer*.

Le client est alors notifié (e-mail + espace client) et l'historique est mis à jour.
Les sauts d'étape sont refusés (ex. « Dossier déposé » → « Validée » directement).

## Gérer les contenus

| Rubrique | Où |
|---|---|
| Page d'accueil : le **slogan** est le grand titre de la bannière, le **sous-titre de la bannière** le texte dessous, le **titre de la bannière** le titre de la section « Je suis… » ; téléphone, adresse, mentions légales | *Paramètres du site* |
| Liens des réseaux sociaux (chaîne WhatsApp, Facebook, TikTok, Instagram) affichés dans le pied de page et sur la page Contact ; laisser vide pour masquer | *Paramètres du site* |
| Chiffres clés de l'accueil | *Chiffres clés* |
| Produits d'épargne / de crédit, taux, montants, pièces à fournir | *Produits* |
| Articles | *Actualités → Articles* (statut Brouillon / Publié / Archivé ; actions groupées) |
| FAQ | *Actualités, conseils et FAQ → FAQ* |
| Agences | *Agences* (latitude/longitude pour le bouton « Itinéraire ») |
| Partenaires et réseaux de transfert | *Partenaires* |
| Messages du formulaire de contact | *Messages de contact* (cocher « traité ») |
| Abonnés à la newsletter | *Abonnés newsletter* (export via sélection) |

Le site se met à jour en moins d'une minute après chaque modification.

Champs « liste » (avantages, pièces à fournir) : saisir au format
`["Premier élément", "Deuxième élément"]`.

## Journal d'audit

*Paramètres du site → Journal d'audit* : liste en lecture seule des opérations sensibles
(dépôt de demande, changement de statut, publication d'articles, création de compte, réinitialisation
de mot de passe), avec l'auteur, la date et l'adresse IP. Aucune entrée ne peut être modifiée ni supprimée.
