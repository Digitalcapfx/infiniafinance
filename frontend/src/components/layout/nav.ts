export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
}

/** Arborescence du site (cahier des charges §3). */
export const NAV: NavItem[] = [
  {
    label: "À propos",
    href: "/a-propos",
    children: [
      { label: "Présentation & historique", href: "/a-propos#presentation" },
      { label: "Mission et vision", href: "/a-propos#mission" },
      { label: "Gouvernance", href: "/a-propos#gouvernance" },
      { label: "Nos agences", href: "/agences" },
    ],
  },
  { label: "Épargne", href: "/epargne" },
  { label: "Financements", href: "/financements" },
  {
    label: "Services en ligne",
    href: "/services-en-ligne",
    children: [
      { label: "Mobile Banking", href: "/services-en-ligne#mobile-banking" },
      { label: "Carte GIMAC", href: "/services-en-ligne#carte-gimac" },
      { label: "Transferts nationaux", href: "/services-en-ligne#transferts-nationaux" },
      { label: "Transferts internationaux", href: "/services-en-ligne#transferts-internationaux" },
    ],
  },
  { label: "Simulateur", href: "/simulateur" },
  { label: "Actualités", href: "/actualites" },
  { label: "Contact", href: "/contact" },
];
