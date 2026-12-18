/**
 * Page d'accueil, section « Je suis… » : rattachement des métiers aux produits existants (slugs du
 * back-office). Pour ajouter un métier ou changer ses produits, modifier cette liste.
 */
export interface Metier {
  id: string;
  label: string;
  /** Phrase d'accroche affichée quand le métier est choisi */
  accroche: string;
  photo?: string;
  position?: string;
  /** Icône lucide quand il n'y a pas de photo */
  icone?: "briefcase" | "sprout" | "building" | "graduation";
  epargne: string[];
  credits: string[];
  conseil: string;
}

export const METIERS: Metier[] = [
  {
    id: "commercant",
    label: "Commerçant·e",
    accroche: "Boutique, comptoir, étal au marché : faites tourner votre stock sans vous essouffler.",
    photo: "/images/informel/commercante-beignets.webp",
    position: "70% 30%",
    epargne: ["epargne-journaliere", "epargne-classique"],
    credits: ["credit-petit-commerce", "credit-equipement"],
    conseil: "Épargnez un peu chaque jour : votre régularité facilite l'accord de votre premier crédit.",
  },
  {
    id: "bayam-sellam",
    label: "Bayam-sellam",
    accroche: "Achetez en gros au bon moment, revendez au quartier : on finance votre approvisionnement.",
    photo: "/images/informel/bayam-sellam-plantain.webp",
    position: "35% 8%",
    epargne: ["epargne-journaliere"],
    credits: ["credit-petit-commerce"],
    conseil: "Un collecteur Infinia peut passer chaque jour au marché récupérer votre épargne.",
  },
  {
    id: "artisan",
    label: "Couturière, artisan",
    accroche: "Nouvelle machine, outils, matières premières : équipez votre atelier.",
    photo: "/images/informel/couturiere-atelier.webp",
    position: "38% 30%",
    epargne: ["epargne-journaliere", "epargne-classique"],
    credits: ["credit-equipement", "credit-petit-commerce"],
    conseil: "Le crédit équipement se rembourse avec ce que la nouvelle machine vous rapporte.",
  },
  {
    id: "transport",
    label: "Pousseur, transporteur",
    accroche: "Pousse, moto, tricycle : devenez propriétaire de votre outil de travail.",
    photo: "/images/informel/pousseur-douala.webp",
    position: "50% 35%",
    epargne: ["epargne-journaliere"],
    credits: ["credit-equipement"],
    conseil: "Fini la location : vos remboursements remplacent ce que vous versiez au propriétaire.",
  },
  {
    id: "ambulant",
    label: "Vendeur ambulant",
    accroche: "Petites recettes, gros projets : mettez de côté dès 500 FCFA par jour.",
    photo: "/images/informel/vendeur-ambulant.webp",
    position: "50% 30%",
    epargne: ["epargne-journaliere"],
    credits: ["credit-petit-commerce"],
    conseil: "Votre épargne reste disponible pour les coups durs, sans frais cachés.",
  },
  {
    id: "salarie",
    label: "Fonctionnaire, salarié",
    accroche: "Projet familial, logement, équipement : un crédit adossé à votre salaire.",
    photo: "/images/informel/fonctionnaire-infirmiere.webp",
    position: "45% 30%",
    epargne: ["epargne-classique", "depot-a-terme"],
    credits: ["credit-fonctionnaire", "credit-immobilier"],
    conseil: "Domiciliez votre salaire chez Infinia pour des conditions préférentielles.",
  },
  {
    id: "agriculteur",
    label: "Agriculteur, éleveur",
    accroche: "Semences, engrais, bétail : un financement calé sur le rythme des récoltes.",
    photo: "/images/informel/cultivatrice-bananes.webp",
    position: "60% 55%",
    epargne: ["epargne-classique"],
    credits: ["credit-agricole"],
    conseil: "Les remboursements peuvent être adaptés aux saisons de vente.",
  },
  {
    id: "entreprise",
    label: "PME, GIC, coopérative",
    accroche: "Fonds de roulement, investissement : grandissez avec un partenaire de proximité.",
    photo: "/images/informel/cooperative-femmes-ayos.webp",
    position: "65% 40%",
    epargne: ["depot-a-terme", "epargne-classique"],
    credits: ["credit-pme", "credit-equipement"],
    conseil: "Un chargé de clientèle dédié vous accompagne dans votre agence.",
  },
  {
    id: "famille",
    label: "Parents, jeunes",
    accroche: "Rentrée scolaire, études, premier compte : préparez l'avenir des enfants.",
    photo: "/images/informel/eleves-uniforme.webp",
    position: "35% 30%",
    epargne: ["epargne-junior", "epargne-etudiant"],
    credits: ["credit-scolaire"],
    conseil: "Ouvrez une épargne junior dès la naissance : chaque mois compte.",
  },
];
