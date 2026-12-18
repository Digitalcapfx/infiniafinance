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
