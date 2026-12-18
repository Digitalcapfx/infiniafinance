import Link from "next/link";

/** Bandeau de page intérieure : fond clair, courbe décorative cyan (jamais confondue avec le logo). */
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
    <section className="relative overflow-hidden bg-infinia-mist">
      <svg aria-hidden className="absolute -right-24 -top-10 h-[130%] text-infinia-cyan/20" viewBox="0 0 400 400" fill="none">
        <path d="M20 300 C 120 40, 280 40, 380 300" stroke="currentColor" strokeWidth="28" strokeLinecap="round" />
      </svg>
      <div className="container-infinia relative py-14 sm:py-20">
        <nav aria-label="Fil d'Ariane" className="mb-5 text-xs text-infinia-anthracite">
          <Link href="/" className="hover:text-infinia-orange">Accueil</Link>
          {crumbs.map((c) => (
            <span key={c.label}>
              <span className="mx-2">/</span>
              {c.href ? <Link href={c.href} className="hover:text-infinia-orange">{c.label}</Link> : <span>{c.label}</span>}
            </span>
          ))}
        </nav>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="max-w-3xl text-3xl leading-tight sm:text-4xl">{title}</h1>
        <div className="filet mt-5" aria-hidden />
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-infinia-anthracite">{intro}</p>}
      </div>
    </section>
  );
}
