# Mobile first et mode hors ligne (PWA)

Les clients d'Infinia consultent le site surtout sur téléphone, souvent avec une connexion
instable. Le site est donc conçu **d'abord pour le mobile** et reste **utilisable sans réseau**.

## Mobile first

- Mise en page pensée pour 360 px de large, puis enrichie à partir de `sm` (640 px), `lg`, `xl`.
- Sur téléphone, les listes de cartes (photos des métiers, produits, actualités) deviennent des
  **carrousels horizontaux** que l'on fait glisser au doigt (utilitaires `rail` / `rail-item`
  dans `frontend/src/app/globals.css`) ; ils redeviennent des grilles sur écran plus large.
- Boutons d'action en pleine largeur sur téléphone, zones tactiles d'au moins 40 px
  (liens du pied de page, téléphones des agences, curseurs du simulateur).
- `viewport` : largeur de l'appareil, zoom autorisé (accessibilité), `viewport-fit=cover`
  et marges `safe-area` pour les écrans à encoche.
- Contrôle : aucune page ne déborde horizontalement à 360 px (vérifié sur les pages principales).

## Application installable

`frontend/src/app/manifest.ts` génère `/manifest.webmanifest` : nom, couleurs de la charte,
icônes (`frontend/public/icons/`, dont une icône « maskable » pour Android) et raccourcis
(Simuler un crédit, Ouvrir un compte, Nos agences). Sur Android, Chrome propose
« Ajouter à l'écran d'accueil » ; sur iPhone : Partager → « Sur l'écran d'accueil ».

## Service worker

| Fichier | Rôle |
|---|---|
| `frontend/src/app/sw.js/route.ts` | Sert `/sw.js`, généré au build : version, pages et images à précharger. |
| `frontend/public/sw-core.js` | Logique du service worker (stratégies de cache). |
| `frontend/src/components/layout/NetworkStatus.tsx` | Enregistrement (en production), bandeau hors ligne, mise à jour automatique, envoi de la file d'attente. |
| `frontend/src/app/hors-ligne/page.tsx` | Page affichée quand une page n'est pas disponible hors ligne ; liste les pages enregistrées. |

### Ce qui est enregistré sur le téléphone

- **À l'installation** (première visite) : toutes les images de `public/images`,
  `public/partners`, `public/brand`, `public/icons`, ainsi que les pages principales
  (accueil, épargne, financements, simulateur, services, agences, contact, FAQ, actualités,
  à propos, formulaires) avec leurs fichiers JS/CSS et les polices.
- **En arrière-plan** juste après : les autres pages du `sitemap.xml` (fiches produits,
  articles). Ce préchargement est sauté si l'utilisateur a activé l'économie de données
  ou est en 2G.
- **À chaque visite** : la page consultée est mise à jour dans le cache.

### Stratégies

| Ressource | Stratégie |
|---|---|
| Pages | Réseau d'abord (4 s max), sinon copie enregistrée, sinon page « Hors ligne ». |
| `/_next/static` (JS, CSS, polices) | Cache d'abord (fichiers immuables). |
| Images de `public/` | Cache d'abord (préchargées). |
| `/_next/image` (images optimisées) | Cache immédiat + rafraîchissement ; hors ligne, repli sur l'image d'origine préchargée. |

### Ce qui n'est jamais mis en cache

- L'**espace client** (`/espace-client…`) : données personnelles.
- Les appels à l'**API** (autre domaine) et toutes les requêtes autres que GET.

## Fonctionnalités hors ligne

- **Consultation** des pages et des images enregistrées, avec un bandeau
  « Vous êtes hors ligne ».
- **Simulateur de crédit** : sans réseau, le calcul complet (mensualité, coût, tableau
  d'amortissement) est fait sur l'appareil par `frontend/src/lib/simulator.ts`, copie exacte
  de `backend/apps/products/simulator.py` (résultats identiques vérifiés). **Toute
  modification de la formule côté serveur doit être reportée dans ce fichier.**
- **Message de contact et inscription newsletter** : enregistrés sur l'appareil
  (`frontend/src/lib/outbox.ts`) puis envoyés automatiquement au retour du réseau.
  Une entrée est supprimée dès son envoi et abandonnée au bout de 7 jours.
- **Ouverture de compte et demande de crédit** : nécessitent une connexion. Les pièces
  justificatives (identité, documents) ne sont **jamais stockées dans le navigateur**.

## Mises à jour

Chaque build produit un nouveau `/sw.js`. La mise à jour est **automatique**, sans clic :

- le navigateur cherche une nouvelle version à chaque ouverture du site, au retour sur l'onglet
  et toutes les 30 minutes ;
- la nouvelle version s'installe en arrière-plan puis s'active d'elle-même (`skipWaiting`) ;
- la page se recharge seule et affiche brièvement « Site mis à jour » ;
- **exception** : si l'utilisateur est en train de remplir un formulaire, le rechargement est
  reporté au moment où il quitte l'onglet, pour ne jamais perdre sa saisie ;
- lors de la toute première visite, aucun rechargement n'a lieu.

Les anciens caches sont supprimés automatiquement.

## Déploiement

- Le service worker exige **HTTPS** (seul `localhost` en est dispensé).
- `/sw.js` est servi avec `Cache-Control: no-cache` : le proxy (Nginx, CDN) **ne doit pas**
  le mettre en cache.
- Le service worker n'est enregistré qu'en production (`npm run build && npm start`), pas
  avec `npm run dev`.

## Tester

1. `npm run build && npm start`, ouvrir le site dans Chrome, attendre le message
   « Site enregistré : il reste consultable même sans connexion ».
2. DevTools → Application → Service workers : cocher **Offline** (ou couper le Wi-Fi).
3. Naviguer : pages, images et simulateur fonctionnent ; une page jamais visitée affiche
   la page « Hors ligne ».
4. Envoyer un message de contact hors ligne, puis rétablir le réseau : il part automatiquement.

## Actualisation automatique des contenus

Une page laissée ouverte se met à jour seule, sans rechargement ni perte de saisie :

| Où | Fréquence | Mécanisme |
|---|---|---|
| Toutes les pages du site (produits, taux, actualités, agences…) | 5 min | `components/layout/AutoRefresh.tsx` : `router.refresh()` (données serveur seulement, les formulaires gardent leur contenu) |
| Espace client : statut des demandes et notifications | 60 s | `useAutoRefresh` dans `components/forms/Dashboard.tsx` |
| Suivi de demande : statut affiché | 5 min | `useAutoRefresh` dans `components/forms/TrackingForm.tsx` ; quota API dédié `suivi` (30/heure) pour ne pas consommer celui des formulaires |

Dans tous les cas : seulement quand l'onglet est visible et en ligne, avec une actualisation
immédiate au retour sur l'onglet ou au retour de la connexion (`frontend/src/lib/useAutoRefresh.ts`).
