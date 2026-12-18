import type { Partner } from "@/lib/types";

/**
 * Logos des partenaires fournis avec le site (frontend/public/partners/).
 * Un logo téléversé dans le back-office (champ « logo » du partenaire) est prioritaire.
 * Les partenaires sans logo ici s'affichent sous forme de pavé texte.
 */
interface LogoLocal {
  src: string;
  /** Fond du pavé quand la charte du partenaire l'exige (ex. jaune MTN). */
  bg?: string;
}

const LOGOS: Record<string, LogoLocal> = {
  "western union": { src: "/partners/western-union.png" },
  moneygram: { src: "/partners/moneygram.png" },
  ria: { src: "/partners/ria.png" },
  "orange money": { src: "/partners/orange-money.png" },
  "mtn mobile money": { src: "/partners/mtn-momo.png", bg: "#FFCB05" },
  "canal+": { src: "/partners/canal-plus.png" },
  socadel: { src: "/partners/socadel.png" },
  gajo: { src: "/partners/gajo.png" },
  gimac: { src: "/partners/gimac.png" },
  camwater: { src: "/partners/camwater.png" },
  dgi: { src: "/partners/dgi.png" },
  wafacash: { src: "/partners/wafacash.png" },
};

const norm = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function logoLocal(name: string): LogoLocal | undefined {
  return LOGOS[norm(name)];
}

/**
 * Partenaires affichés quand l'API ne répond pas (site déployé sans back-office joignable,
 * panne passagère). Même ordre que dans le back-office ; dès que l'API répond, c'est la liste
 * du back-office qui s'affiche.
 */
export const PARTENAIRES_PAR_DEFAUT: Partner[] = [
  { id: -1, name: "Western Union", kind: "transfert", logo: null, url: "" },
  { id: -2, name: "MoneyGram", kind: "transfert", logo: null, url: "" },
  { id: -3, name: "Ria", kind: "transfert", logo: null, url: "" },
  { id: -4, name: "Wafacash", kind: "transfert", logo: null, url: "" },
  { id: -5, name: "MTN Mobile Money", kind: "paiement", logo: null, url: "" },
  { id: -6, name: "Orange Money", kind: "paiement", logo: null, url: "" },
  { id: -7, name: "GIMAC", kind: "paiement", logo: null, url: "" },
  { id: -8, name: "Canal+", kind: "paiement", logo: null, url: "" },
  { id: -9, name: "SOCADEL", kind: "paiement", logo: null, url: "" },
  { id: -10, name: "Camwater", kind: "paiement", logo: null, url: "" },
  { id: -11, name: "DGI", kind: "institution", logo: null, url: "" },
  { id: -12, name: "GAJO", kind: "transfert", logo: null, url: "" },
];
