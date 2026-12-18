import { ArrowLeftRight, CreditCard, Globe2, Smartphone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import SectionTitle from "@/components/ui/SectionTitle";

export interface ServiceLogo {
  src: string;
  alt: string;
  /** Fond imposé par la charte du partenaire (ex. jaune MTN). */
  bg?: string;
}

export interface DigitalService {
  id: string;
  icon: LucideIcon;
  title: string;
  text: string;
  /** Logos affichés sur la carte : Infinia pour ses propres canaux, sinon les réseaux partenaires. */
  logos: ServiceLogo[];
}

export const SERVICES: DigitalService[] = [
  { id: "mobile-banking", icon: Smartphone, title: "Mobile Banking",
    text: "Consultez votre solde, versez et retirez via Mobile Money, 24 h/24 depuis votre téléphone.",
    logos: [{ src: "/brand/logo-infinia-sm.png", alt: "Infinia Finance" }] },
  { id: "carte-gimac", icon: CreditCard, title: "Carte GIMAC",
    text: "Retirez et payez dans tout le réseau interbancaire de la CEMAC avec votre carte Infinia.",
    logos: [{ src: "/partners/gimac.png", alt: "GIMAC" }] },
  { id: "transferts-nationaux", icon: ArrowLeftRight, title: "Transferts nationaux",
    text: "Envoyez de l'argent à vos fournisseurs et à votre famille partout au Cameroun.",
    logos: [{ src: "/partners/groupe-transferts-nationaux.png", alt: "MTN Mobile Money, Orange Money, GAJO" }] },
  { id: "transferts-internationaux", icon: Globe2, title: "Transferts internationaux",
    text: "Recevez les fonds de la diaspora via nos réseaux partenaires, en toute sécurité.",
    logos: [{ src: "/partners/groupe-transferts-internationaux.png", alt: "Western Union, MoneyGram, Ria, Wafacash" }] },
];

/**
 * Logos d'un service, centrés. Les réseaux de transfert sont regroupés en une seule image
 * (public/partners/groupe-*.png) ; un logo seul s'affiche en grand, plusieurs en vignettes.
 */
export function ServiceLogos({ logos, className = "" }: { logos: ServiceLogo[]; className?: string }) {
  const single = logos.length === 1;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      {logos.map((l) => (
        <span key={l.src} title={l.alt} style={l.bg ? { background: l.bg } : undefined}
          className={`relative block overflow-hidden ${single ? "h-full w-full" : "h-9 w-[4.5rem] rounded-lg border border-slate-200 bg-white"}`}>
          <Image src={l.src} alt={l.alt} fill sizes="260px" className={`object-contain ${single ? "" : "p-1"}`} />
        </span>
      ))}
    </div>
  );
}

export default function DigitalServices() {
  return (
    <section className="py-20">
      <div className="container-infinia">
        <SectionTitle eyebrow="Services numériques" title="Votre agence dans votre poche"
          intro="Plus besoin de fermer l'atelier ou de quitter l'étal pour gérer votre argent." />
        <div className="rail gap-5 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ id, title, text, logos }) => (
            <Link key={id} href={`/services-en-ligne#${id}`} className="rail-item card group flex flex-col p-6 transition hover:border-infinia-cyan">
              <ServiceLogos logos={logos} className="h-32 rounded-2xl bg-infinia-mist/60 p-3" />
              <h3 className="mt-5 text-base">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-infinia-anthracite">{text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
