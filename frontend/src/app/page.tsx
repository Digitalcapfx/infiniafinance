import { ArrowRight, Clock, HandCoins, MapPin, Phone, PiggyBank, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import NewsletterForm from "@/components/forms/NewsletterForm";
import Simulator from "@/components/forms/Simulator";
import ArticleCard from "@/components/home/ArticleCard";
import DigitalServices from "@/components/home/DigitalServices";
import KeyFigures from "@/components/home/KeyFigures";
import MetierPicker from "@/components/home/MetierPicker";
import Partners from "@/components/home/Partners";
import Motif from "@/components/ui/Motif";
import SectionTitle from "@/components/ui/SectionTitle";
import { getAgencies, getCredits, getHome } from "@/lib/api";
import { PARTENAIRES_PAR_DEFAUT } from "@/lib/partners";
import { SLOGAN } from "@/lib/config";

const DEFAULT_SECTION_TITLE = "La finance qui avance avec ceux qui font vivre nos marchés";
const DEFAULT_SUBTITLE =
  "Couturières, commerçantes, pousseurs, bayam-sellam, artisans : épargnez au quotidien et financez vos projets avec un partenaire de proximité.";

/** Exemple de parcours (illustratif, sans citation ni personne réelle). */
const ETAPES = [
  { Icone: PiggyBank, titre: "J'épargne chaque jour", texte: "Dès 500 FCFA, déposés en agence, par Mobile Money ou auprès du collecteur qui passe au marché." },
  { Icone: HandCoins, titre: "J'obtiens mon crédit", texte: "Ma régularité d'épargne appuie ma demande : réponse de l'agence sous 72 h, après étude du dossier." },
  { Icone: Truck, titre: "J'achète en gros", texte: "Je m'approvisionne au meilleur prix et je rembourse au rythme de mes ventes." },
];

/**
 * Page d'accueil « hybride » : photo forte + slogan → « Je suis… » → simulateur → services
 * numériques → exemple de parcours → chiffres & partenaires → agences → actualités → newsletter.
 * Textes de la bannière modifiables dans le back-office (Paramètres du site).
 */
export default async function HomePage() {
  // Tous les crédits pour « Je suis… » (l'API d'accueil n'en renvoie qu'une sélection).
  const [data, agences, tousCredits] = await Promise.all([getHome(), getAgencies(), getCredits()]);
  const s = data?.settings;
  const troisAgences = [...agences].sort((a, b) => Number(b.is_head_office) - Number(a.is_head_office)).slice(0, 3);

  return (
    <>
      {/* 1. Photo forte + slogan */}
      <section className="relative isolate overflow-hidden bg-infinia-night">
        <Image src="/images/informel/couturiere-atelier.webp" alt="Couturière dans son atelier" fill priority sizes="100vw"
          className="-z-10 object-cover" style={{ objectPosition: "60% 30%" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-infinia-night via-infinia-night/70 to-infinia-blue/30 lg:bg-gradient-to-r lg:from-infinia-night lg:via-infinia-night/75 lg:to-transparent" aria-hidden />
        {/* Visuel d'identité : bande verticale sur ordinateur, bandeau sous la photo sur téléphone */}
        <div aria-hidden className="motif-vertical absolute inset-y-0 right-0 hidden w-[28rem] lg:block" />
        <div className="container-infinia flex min-h-[560px] flex-col justify-end py-12 sm:min-h-[600px] lg:justify-center lg:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-infinia-cyan">Microfinance de proximité · Cameroun</p>
            <h1 className="mt-4 text-3xl leading-tight !text-white sm:text-5xl">{s?.slogan || SLOGAN}</h1>
            <div className="filet mt-6" aria-hidden />
            <p className="mt-5 text-lg leading-relaxed text-white/85">{s?.hero_subtitle || DEFAULT_SUBTITLE}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/ouvrir-un-compte" className="btn-accent w-full sm:w-auto">Ouvrir un compte <ArrowRight size={18} aria-hidden /></Link>
              <Link href="/demande-credit" className="btn-light w-full sm:w-auto">Demander un crédit</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-white/80">
              <ShieldCheck size={18} className="shrink-0 text-infinia-cyan" aria-hidden />
              <span>Établissement de microfinance de 2<sup>e</sup> catégorie agréé</span>
            </p>
          </div>
        </div>
        <div aria-hidden className="fond-identite relative h-40 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_55%)] lg:hidden">
          <Motif className="!w-full !opacity-100 ![mask-image:none]" />
        </div>
      </section>

      {/* 2. Je suis… */}
      <section className="py-16">
        <div className="container-infinia">
          <SectionTitle eyebrow="Je suis…" title={s?.hero_title || DEFAULT_SECTION_TITLE}
            intro="Touchez votre métier : nous vous montrons l'épargne et les financements adaptés." />
          <MetierPicker savings={data?.savings ?? []} credits={tousCredits.length ? tousCredits : data?.credits ?? []} variant="compact" />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/epargne" className="btn-outline w-full sm:w-auto">Toute l&apos;épargne</Link>
            <Link href="/financements" className="btn-outline w-full sm:w-auto">Tous les financements</Link>
          </div>
        </div>
      </section>

      {/* 3. Simulateur */}
      <section className="bg-infinia-mist py-16">
        <div className="container-infinia grid items-start gap-10 lg:grid-cols-[2fr_3fr]">
          <div>
            <SectionTitle eyebrow="Simulateur" title="Combien vais-je rembourser ?" />
            <p className="-mt-4 text-infinia-anthracite">
              Choisissez le montant et la durée : la mensualité s&apos;affiche tout de suite, même sans connexion.
              Envoyez ensuite votre pré-demande en ligne, la réponse vient de votre agence.
            </p>
          </div>
          <Simulator products={data?.credits ?? []} compact />
        </div>
      </section>

      {/* 4. Services numériques */}
      <DigitalServices />

      {/* 5. Exemple de parcours */}
      <section className="py-16">
        <div className="container-infinia">
          <div className="grid overflow-hidden rounded-[2rem] bg-infinia-blue lg:grid-cols-2">
            <div className="relative h-72 sm:h-96 lg:h-auto">
              <Image src="/images/informel/bayam-sellam-plantain.webp" alt="Bayam-sellam au marché" fill sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover" style={{ objectPosition: "35% 8%" }} />
            </div>
            <div className="p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-infinia-cyan">Comment ça marche</p>
              <h2 className="mt-3 text-2xl !text-white sm:text-3xl">Exemple : une bayam-sellam qui veut grandir</h2>
              <ol className="mt-8 space-y-6">
                {ETAPES.map(({ Icone, titre, texte }, i) => (
                  <li key={titre} className="flex gap-4">
                    <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-infinia-cyan">
                      <Icone size={24} aria-hidden />
                      <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-infinia-orange text-[11px] font-bold text-white">{i + 1}</span>
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{titre}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-white/80">{texte}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <Link href="/financements/credit-petit-commerce" className="btn-accent mt-10 w-full !whitespace-normal text-center sm:w-auto">
                Découvrir le crédit petit commerce <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Confiance */}
      <KeyFigures items={data?.key_figures ?? []} />
      <Partners items={data?.partners?.length ? data.partners : PARTENAIRES_PAR_DEFAUT} />

      {/* 7. Agences */}
      {troisAgences.length > 0 && (
        <section className="bg-infinia-mist py-16">
          <div className="container-infinia">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle eyebrow="Près de chez vous" title="Une agence pour vous recevoir" />
              <Link href="/agences" className="btn-outline mb-10">Toutes les agences</Link>
            </div>
            <ul className="rail gap-5 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3">
              {troisAgences.map((a) => (
                <li key={a.id} className="rail-item card p-6">
                  <p className="eyebrow">{a.is_head_office ? "Siège" : a.city}</p>
                  <h3 className="mt-2 text-lg">{a.name}</h3>
                  <p className="mt-3 flex gap-2 text-sm text-infinia-anthracite"><MapPin size={16} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden />{a.address}, {a.city}</p>
                  {a.opening_hours && <p className="mt-2 flex gap-2 text-sm text-infinia-anthracite"><Clock size={16} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden />{a.opening_hours}</p>}
                  {a.phone && (
                    <a href={`tel:${a.phone.replace(/\s/g, "")}`} className="mt-4 inline-flex min-h-10 items-center gap-2 font-semibold text-infinia-blue">
                      <Phone size={16} aria-hidden /> {a.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 8. Actualités */}
      {data && data.articles.length > 0 && (
        <section className="py-16">
          <div className="container-infinia">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle eyebrow="Actualités & conseils" title="Bien gérer son argent au quotidien" />
              <Link href="/actualites" className="btn-outline mb-10">Toutes les actualités</Link>
            </div>
            <div className="rail gap-6 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3">
              {data.articles.map((a) => <div key={a.slug} className="rail-item"><ArticleCard a={a} /></div>)}
            </div>
          </div>
        </section>
      )}

      {/* 9. Newsletter */}
      <section className="container-infinia pt-4">
        <div className="relative overflow-hidden rounded-[2rem] fond-identite px-8 py-12 sm:px-14">
          <Motif className="lg:!opacity-30" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-infinia-cyan">Newsletter</p>
              <h2 className="mt-3 text-2xl !text-white">Nos conseils pour faire grandir votre activité</h2>
              <p className="mt-2 text-white/80">Un e-mail par mois. Désinscription en un clic.</p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
