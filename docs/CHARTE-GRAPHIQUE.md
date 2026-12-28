# Application de la charte graphique

Référence : *Charte graphique Infinia Finance SA, v1.0, novembre 2026*.

## Couleurs

Définies une seule fois dans `frontend/src/app/globals.css` (bloc `@theme`) et utilisées via les
classes Tailwind correspondantes.

| Nom charte | Hex | Classe | Usage sur le site |
|---|---|---|---|
| Bleu institutionnel | `#1C449C` | `infinia-blue` | Titres, boutons principaux, bandeau supérieur, bloc chiffres clés |
| Cyan énergie | `#23BEEB` | `infinia-cyan` | Aplats d'icônes, filets, focus clavier, courbes décoratives |
| Orange accent | `#F36921` | `infinia-orange` | Appels à l'action (« Ouvrir un compte »), sur-titres, détails |
| Bleu nuit | `#112849` | `infinia-night` | Texte courant |
| Anthracite | `#2D3748` | `infinia-anthracite` | Paragraphes secondaires |

Répartition respectée : blanc ≈ 60 %, bleu ≈ 25 %, cyan ≈ 10 %, orange ≈ 5 %.

## Typographie

| Usage | Police | Chargement |
|---|---|---|
| Titres, chiffres clés | **Michroma** | `next/font/google` (auto-hébergée au build) |
| Texte courant, formulaires | **Montserrat** | `next/font/google` |
| Sous-titres | Montserrat en capitales espacées (classe `eyebrow`), à la manière du bandeau « FINANCE » |

## Logo

Fichiers dans `frontend/public/brand/` — **tous sur fond transparent** :

| Fichier | Taille | Origine |
|---|---|---|
| `logo-infinia.png` | 852 × 762 | Logotype de référence extrait de la charte (page 4), masque de transparence d'origine, couleurs converties CMJN → sRGB avec le profil FOGRA39 |
| `logo-infinia-sm.png` | 426 × 381 | Version réduite |
| `logo-infinia-finance-sa.png` | 437 × 301 | Variante « FINANCE SA » issue de `logo.jpg`, fond blanc retiré |
| `symbole-infinia.png` | 512 × 512 | Symbole seul (icône d'application) |
| `public/favicon.png` | 64 × 64 | Favicon |

Règles appliquées (charte p. 5 et 8) :

- le logo est toujours posé sur une zone claire (en-tête blanc, pied de page `#F4F8FC`) ;
- jamais sur le bleu (le bandeau supérieur bleu ne contient que du texte blanc) ;
- jamais déformé : le composant `Logo` conserve le ratio d'origine ;
- pas d'ombre, de contour ni de recoloration ;
- le visuel d'identité (couverture de la charte : réseau de points et infini orange sur fond bleu) est
  un décor, il ne remplace jamais le logo et ne se pose pas dessous.

## Visuel d'identité

Redessiné en vectoriel d'après `identite.png` (161 × 439 px, trop petit pour être agrandi) :

| Fichier (`frontend/public/brand/`) | Usage |
|---|---|
| `motif-vertical.svg` | Bande à droite de la bannière d'accueil (ordinateur), classe `motif-vertical` |
| `motif-horizontal.svg` | Bandeaux de toutes les pages intérieures (`PageHero`), chiffres clés, newsletter : composant `Motif` + classe `fond-identite` |

Sur téléphone le motif est atténué derrière les textes pour garder un bon contraste.

## Formes

- Filet double bleu + orange sous chaque titre (classe `filet`), repris des pages de la charte.
- Angles arrondis (`rounded-[1.25rem]`), cartes à bord fin, ombres légères.

## Photos de l'économie informelle

La page d'accueil met en avant les métiers de l'informel (grande photo de la bannière, tuiles
« Je suis… » par métier, exemple de parcours d'une bayam-sellam). Photos réelles prises au Cameroun (Douala, Bafia…), issues de **Wikimedia Commons**,
redimensionnées en 1 400 à 1 600 px et converties en WebP (`frontend/public/images/informel/`).

| Fichier | Métier | Auteur | Licence |
|---|---|---|---|
| `couturiere-atelier.webp` | Couturière | Minette Lontsie | CC BY-SA 4.0 |
| `bayam-sellam-plantain.webp` | Bayam-sellam | Minette Lontsie | CC BY-SA 4.0 |
| `commercante-beignets.webp` | Commerçante (beignets) | Nkvictor | CC BY-SA 4.0 |
| `commercants-ambulants.webp` | Vendeurs ambulants | Kekiwiyi | CC BY-SA 4.0 |
| `atelier-couture.webp` | Atelier de couture | Minette Lontsie | CC BY-SA 4.0 |
| `fonctionnaire-infirmiere.webp` | Infirmière, hôpital Laquintinie de Douala (tuile « Fonctionnaire, salarié ») | Destiny Deffo | CC BY-SA 4.0 |
| `cultivatrice-bananes.webp` | Cultivatrice (tuile « Agriculteur, éleveur ») | Hnkamwa | CC BY-SA 4.0 |
| `cooperative-femmes-ayos.webp` | Coopérative de femmes d'Ayos (tuile « PME, GIC, coopérative ») | Simbanematick | CC BY-SA 4.0 |
| `eleves-uniforme.webp` | Élèves en uniforme, de dos (tuile « Parents, jeunes ») | Happiraphael | CC BY-SA 4.0 |
| `commercantes-bafia.webp` | Commerçantes (Bafia) | Bediong | CC BY-SA 4.0 |
| `pousseur-douala.webp` | Pousseur (Douala) | Minette Lontsie | CC BY-SA 4.0 |
| `vendeur-ambulant.webp` | Vendeur ambulant (pousse-pousse) | Minette Lontsie | CC BY-SA 4.0 |

**Obligation de la licence CC BY-SA** : citer l'auteur et la licence. C'est fait sur la page
`/credits-photos` (lien dans le pied de page) et sous la galerie. Ne pas retirer ces mentions.

Pour remplacer une photo par une photo d'Infinia (recommandé à terme, avec l'accord écrit des
personnes photographiées) : déposer le fichier dans `public/images/informel/` et modifier
`src/lib/informel.ts` (champ `position` pour ajuster le cadrage).

## Logos des partenaires

Fichiers dans `frontend/public/partners/`, associés aux partenaires par leur nom dans
`frontend/src/lib/partners.ts` : Western Union, MoneyGram, Ria, Orange Money, MTN Mobile Money, Canal+,
SOCADEL (ex-Eneo), Camwater, DGI, Wafacash, GAJO, GIMAC.
Ces logos sont des marques déposées de leurs propriétaires et ne sont utilisés que pour signaler le
partenariat. Sources : Wikimedia Commons ; sites officiels de GIMAC, de Camwater et de la DGI ; applications officielles Wafacash et Gajo ;
logo SOCADEL extrait du visuel de presse « Eneo devient SOCADEL » (à remplacer par le fichier officiel) ; il est préférable de les remplacer par les
fichiers officiels fournis par chaque partenaire.

Un logo téléversé dans le back-office (Partenaires → champ « logo ») est prioritaire sur le fichier
local. Un partenaire sans logo s'affiche avec son nom en toutes lettres.
