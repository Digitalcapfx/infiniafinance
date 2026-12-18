import type { Metadata } from "next";
import Image from "next/image";

import PageHero from "@/components/ui/PageHero";
import { PHOTOS_INFORMEL } from "@/lib/informel";

export const metadata: Metadata = { title: "Crédits photos" };

export default function CreditsPage() {
  return (
    <>
      <PageHero title="Crédits photos" intro="Les photographies de travailleurs de l'économie informelle proviennent de Wikimedia Commons."
        crumbs={[{ label: "Crédits photos" }]} />
      <section className="container-infinia grid gap-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {PHOTOS_INFORMEL.map((p) => (
          <figure key={p.src} className="card overflow-hidden">
            <div className="relative h-40"><Image src={p.src} alt={p.metier} fill className="object-cover" sizes="25vw" /></div>
            <figcaption className="p-4 text-xs leading-relaxed">
              <strong className="block text-sm text-infinia-blue">{p.metier}</strong>
              Auteur : {p.auteur}<br />Licence : {p.licence}<br />
              <a href={p.source} target="_blank" rel="noopener noreferrer" className="text-infinia-orange underline">Source</a>
            </figcaption>
          </figure>
        ))}
      </section>
      <p className="container-infinia text-xs text-slate-500">
        Images redimensionnées et converties au format WebP. Licence CC BY-SA : <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">creativecommons.org/licenses/by-sa/4.0</a>.
      </p>
    </>
  );
}
