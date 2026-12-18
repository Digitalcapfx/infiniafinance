/**
 * Photos de l'économie informelle camerounaise affichées sur la page d'accueil.
 * Source : Wikimedia Commons, licences CC BY-SA (crédits affichés sur /credits-photos).
 */
export interface InformelPhoto {
  src: string;
  metier: string;
  legende: string;
  auteur: string;
  licence: string;
  source: string;
  /** Cadrage de l'image (object-position CSS) */
  position?: string;
}

export const PHOTOS_INFORMEL: InformelPhoto[] = [
  {
    src: "/images/informel/couturiere-atelier.webp",
    metier: "Couturière",
    legende: "Dans son atelier, elle coud l'avenir de sa famille.",
    position: "38% 30%",
    auteur: "Minette Lontsie",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Couturi%C3%A8re_dans_son_atelier.jpg",
  },
  {
    src: "/images/informel/bayam-sellam-plantain.webp",
    metier: "Bayam-sellam",
    legende: "Plantain, patate, arachides : elle approvisionne tout le quartier.",
    position: "35% 8%",
    auteur: "Minette Lontsie",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Bayam_Sellam_qui_vend_plantain,_patate,_banane,_arachides.jpg",
  },
  {
    src: "/images/informel/commercante-beignets.webp",
    metier: "Commerçante",
    legende: "Beignets du matin : des recettes quotidiennes à faire fructifier.",
    position: "70% 30%",
    auteur: "Nkvictor",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Commercante_beignets1.jpg",
  },
  {
    src: "/images/informel/commercants-ambulants.webp",
    metier: "Vendeurs ambulants",
    legende: "Leur boutique tient sur la tête, leur clientèle dans toute la ville.",
    position: "45% 25%",
    auteur: "Kekiwiyi",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Happy_hawkers.jpg",
  },
  {
    src: "/images/informel/commercantes-bafia.webp",
    metier: "Commerçantes",
    legende: "Au marché de Bafia, chaque étal est une entreprise.",
    auteur: "Bediong",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Produce_Vendors_in_Bafia_-_Cameroon.jpg",
  },
  {
    src: "/images/informel/pousseur-douala.webp",
    metier: "Pousseur",
    legende: "À Douala, il fait circuler les marchandises de la ville.",
    auteur: "Minette Lontsie",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Truck_Pusher_in_Douala.jpg",
  },
  {
    src: "/images/informel/vendeur-ambulant.webp",
    metier: "Vendeur ambulant",
    legende: "Son pousse-pousse est sa boutique mobile.",
    auteur: "Minette Lontsie",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Vente_dans_un_pousse.jpg",
  },
  {
    src: "/images/informel/atelier-couture.webp",
    metier: "Atelier de couture",
    legende: "Des créations en pagne qui habillent toute la rue.",
    auteur: "Minette Lontsie",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Femmes_au_couturi%C3%A8res_au_travail.jpg",
  },
  {
    src: "/images/informel/fonctionnaire-infirmiere.webp",
    metier: "Infirmière (salariée)",
    legende: "À l'hôpital Laquintinie de Douala, elle soigne et prépare l'avenir de sa famille.",
    position: "45% 30%",
    auteur: "Destiny Deffo",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Infirmi%C3%A8re_A_l%27h%C3%B4pital_Laquintinie_de_Douala_19.jpg",
  },
  {
    src: "/images/informel/cultivatrice-bananes.webp",
    metier: "Cultivatrice",
    legende: "Récolte de bananes : le fruit d'une saison de travail.",
    position: "60% 55%",
    auteur: "Hnkamwa",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Cultivatrice_camerounaise5.jpg",
  },
  {
    src: "/images/informel/cooperative-femmes-ayos.webp",
    metier: "Coopérative de femmes",
    legende: "Coopérative de femmes d'Ayos : le manioc part ensemble vers le marché.",
    position: "65% 40%",
    auteur: "Simbanematick",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Femmes_Rurale_du_d%27Ayos_Cameroun_%C3%A0_tous_les_risques.jpg",
  },
  {
    src: "/images/informel/eleves-uniforme.webp",
    metier: "Élèves",
    legende: "Élèves en uniforme au défilé de la fête nationale.",
    position: "35% 30%",
    auteur: "Happiraphael",
    licence: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:El%C3%A8ves_au_d%C3%A9fil%C3%A9.jpg",
  },
];
