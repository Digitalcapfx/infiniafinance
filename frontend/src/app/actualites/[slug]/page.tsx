import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import PageHero from "@/components/ui/PageHero";
import { getArticle } from "@/lib/api";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt, openGraph: { images: a.cover ? [a.cover] : [] } } : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <>
      <PageHero eyebrow={a.category.name} title={a.title}
        crumbs={[{ label: "Actualités", href: "/actualites" }, { label: a.category.name }]} />
      <article className="container-infinia max-w-3xl py-14">
        <p className="mb-6 text-sm text-slate-500">{formatDate(a.published_at)} · {a.author_name}</p>
        {a.cover && (
          <div className="relative mb-10 h-80 overflow-hidden rounded-[1.5rem]">
            <Image src={a.cover} alt="" fill className="object-cover" sizes="768px" unoptimized={a.cover.startsWith("http")} />
          </div>
        )}
        <p className="mb-6 text-lg font-medium text-infinia-night">{a.excerpt}</p>
        <div className="prose-infinia">
          {(a.content ?? "").split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <Link href="/actualites" className="btn-outline mt-10">← Toutes les actualités</Link>
      </article>
    </>
  );
}
