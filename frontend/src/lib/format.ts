const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 1500000 → « 1 500 000 FCFA » */
export const formatFCFA = (n: number) => `${fcfa.format(n).replace(/\u202f/g, " ")} FCFA`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export const formatRate = (rate: string | number) => `${Number(rate).toLocaleString("fr-FR")} %`;
