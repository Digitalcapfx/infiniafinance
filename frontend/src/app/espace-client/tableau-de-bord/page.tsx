import type { Metadata } from "next";

import Dashboard from "@/components/forms/Dashboard";

export const metadata: Metadata = { title: "Tableau de bord", robots: { index: false } };

export default function TableauDeBordPage() {
  return <section className="container-infinia py-14"><Dashboard /></section>;
}
