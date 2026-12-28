import Link from "next/link";

import Motif from "./Motif";

/** Bandeau de page intérieure : visuel d'identité de la charte (réseau et infini sur fond bleu), texte blanc. */
export default function PageHero({
  eyebrow,
  title,
  intro,
  crumbs = [],
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative overflow-hidden fond-identite">
      <Motif />
      <div className="container-infinia relative py-14 sm:py-20">
        <nav aria-label="Fil d'Ariane" className="mb-5 text-xs text-white/80">
          <Link href="/" className="hover:text-infinia-cyan">Accueil</Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              <span className="mx-2">/</span>
              {c.href ? <Link href={c.href} className="hover:text-infinia-cyan">{c.label}</Link> : <span>{c.label}</span>}
            </span>
          ))}
        </nav>
        {eyebrow && <p className="eyebrow mb-3 !text-infinia-cyan">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl leading-tight !text-white sm:text-4xl lg:max-w-2xl">{title}</h1>
        <div className="filet mt-5" aria-hidden />
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 lg:max-w-xl">{intro}</p>}
      </div>
    </section>
  );
}
