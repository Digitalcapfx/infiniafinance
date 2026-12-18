import { Eye, HeartHandshake, Infinity as InfinityIcon, Target, Users, Zap } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import PageHero from "@/components/ui/PageHero";
import SectionTitle from "@/components/ui/SectionTitle";

export const metadata: Metadata = {
  title: "À propos",
  description: "Présentation, mission, vision et gouvernance d'Infinia Finance SA, microfinance de proximité au Cameroun.",
};

// Valeurs issues du « cadre de la marque » de la charte graphique
const VALEURS = [
  { icon: HeartHandshake, t: "Confiance", d: "Des documents structurés, des informations lisibles et des coordonnées faciles à trouver." },
  { icon: InfinityIcon, t: "Continuité", d: "Un accompagnement dans la durée, de la première épargne au financement de l'entreprise." },
  { icon: Users, t: "Proximité", d: "Un ton simple, accueillant et précis ; des agents présents sur les marchés." },
  { icon: Zap, t: "Dynamisme", d: "Des services numériques et des réponses rapides pour ne pas freiner votre activité." },
];

// À compléter avec la composition officielle validée par la direction
const GOUVERNANCE = [
  { role: "Conseil d'administration", d: "Définit les orientations stratégiques et veille au respect de la réglementation COBAC." },
  { role: "Direction générale", d: "Met en œuvre la stratégie, pilote le réseau d'agences et la qualité de service." },
  { role: "Contrôle interne & conformité", d: "Supervise la gestion des risques, la lutte anti-blanchiment et la protection des données." },
  { role: "Comité de crédit", d: "Étudie et valide les dossiers de financement selon des critères transparents." },
];

export default function AProposPage() {
  return (
    <>
      <PageHero eyebrow="Qui sommes-nous" title="Une microfinance née pour ceux qui entreprennent au quotidien"
        intro="Infinia Finance SA est un établissement de microfinance de deuxième catégorie basé à Douala." crumbs={[{ label: "À propos" }]} />

      <section id="presentation" className="container-infinia grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Présentation & historique" title="Au service de l'économie réelle" />
          <div className="prose-infinia">
            <p>Infinia Finance SA est née d&apos;un constat simple : au Cameroun, la majorité des actifs travaillent dans
              l&apos;économie informelle, sans accès adapté aux services financiers. Couturières, commerçantes, pousseurs,
              artisans, bayam-sellam gèrent pourtant chaque jour des recettes et des projets.</p>
            <p>Notre réponse : une épargne collectée sur le lieu de travail, des crédits dimensionnés selon les recettes réelles
              et des conseillers qui parlent le langage du terrain. Avec le symbole de l&apos;infini, nous affirmons un
              engagement : accompagner nos clients sans limite dans leur progression.</p>
          </div>
        </div>
        <div className="relative h-96 overflow-hidden rounded-[2rem]">
          <Image src="/images/informel/atelier-couture.webp" alt="Atelier de couture au Cameroun" fill className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
        </div>
      </section>

      <section id="mission" className="bg-infinia-mist py-20">
        <div className="container-infinia grid gap-6 md:grid-cols-2">
          <div className="card p-8">
            <Target className="text-infinia-orange" size={32} aria-hidden />
            <h2 className="mt-4 text-xl">Notre mission</h2>
            <p className="mt-3 text-infinia-anthracite">Offrir aux travailleurs indépendants, aux micro-entreprises et aux
              ménages des services d&apos;épargne et de crédit simples, sûrs et accessibles, pour sécuriser leurs revenus et
              financer leur croissance.</p>
          </div>
          <div className="card p-8">
            <Eye className="text-infinia-orange" size={32} aria-hidden />
            <h2 className="mt-4 text-xl">Notre vision</h2>
            <p className="mt-3 text-infinia-anthracite">Devenir la microfinance de référence de l&apos;inclusion financière au
              Cameroun, en combinant la proximité humaine et les outils numériques.</p>
          </div>
        </div>
        <div className="container-infinia mt-14">
          <SectionTitle eyebrow="Nos valeurs" title="Le cadre de notre marque" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALEURS.map(({ icon: Icon, t, d }, i) => (
              <div key={t} className="card p-6">
                <p className="font-display text-sm text-infinia-orange">0{i + 1}</p>
                <Icon className="mt-3 text-infinia-blue" aria-hidden />
                <h3 className="mt-3 text-base">{t}</h3>
                <p className="mt-2 text-sm text-infinia-anthracite">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="gouvernance" className="container-infinia py-20">
        <SectionTitle eyebrow="Gouvernance" title="Une organisation transparente et contrôlée" />
        <div className="grid gap-5 md:grid-cols-2">
          {GOUVERNANCE.map((g) => (
            <div key={g.role} className="flex gap-4 rounded-2xl border border-slate-100 p-6">
              <span className="mt-1 h-10 w-1 shrink-0 rounded-full bg-infinia-cyan" aria-hidden />
              <div><h3 className="text-base">{g.role}</h3><p className="mt-2 text-sm text-infinia-anthracite">{g.d}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-10"><Link href="/agences" className="btn-primary">Découvrir nos agences</Link></div>
      </section>
    </>
  );
}
