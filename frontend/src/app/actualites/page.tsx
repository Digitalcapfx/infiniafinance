import type { Metadata } from "next";
import Link from "next/link";

import ArticleCard from "@/components/home/ArticleCard";
import EmptyState from "@/components/ui/EmptyState";
import PageHero from "@/components/ui/PageHero";
import { getArticles } from "@/lib/api";

export const metadata: Metadata = { title: "Actualités & conseils", description: "Conseils financiers, actualités et finance inclusive." };

const CATEGORIES = ["Finance inclusive", "Conseils", "Financement", "Entreprise", "Technologie", "Partenariat"];
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

type Props = { searchParams: Promise<{ categorie?: string; page?: string }> };

export default async function ActualitesPage({ searchParams }: Props) {
  const { categorie, page } = await searchParams;
  const qs = new URLSearchParams();
  if (categorie) qs.set("category__slug", categorie);
  if (page) qs.set("page", page);
  const data = await getArticles(qs.size ? `?${qs}` : "");
  const current = Number(page ?? 1);

  return (
    <>
      <PageHero eyebrow="Actualités & conseils" title="Comprendre, épargner, investir" crumbs={[{ label: "Actualités" }]} />
      <section className="container-infinia py-16">
        <nav aria-label="Catégories" className="mb-10 flex flex-wrap gap-2">
          <Link href="/actualites" className={`rounded-full px-4 py-2 text-sm font-semibold ${!categorie ? "bg-infinia-blue text-white" : "bg-infinia-mist"}`}>Toutes</Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/actualites?categorie=${slugify(c)}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${categorie === slugify(c) ? "bg-infinia-blue text-white" : "bg-infinia-mist hover:text-infinia-blue"}`}>{c}</Link>
          ))}
        </nav>
        {data.results.length === 0 ? <EmptyState message="Aucun article dans cette catégorie pour le moment." /> : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.results.map((a) => <ArticleCard key={a.slug} a={a} />)}</div>
        )}
        {(data.previous || data.next) && (
          <div className="mt-10 flex justify-center gap-3">
            {data.previous && <Link className="btn-outline" href={`/actualites?${new URLSearchParams({ ...(categorie && { categorie }), page: String(current - 1) })}`}>Précédent</Link>}
            {data.next && <Link className="btn-outline" href={`/actualites?${new URLSearchParams({ ...(categorie && { categorie }), page: String(current + 1) })}`}>Suivant</Link>}
          </div>
        )}
      </section>
    </>
  );
}
