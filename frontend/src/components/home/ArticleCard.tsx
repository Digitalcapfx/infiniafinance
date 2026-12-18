import Image from "next/image";
import Link from "next/link";

import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export default function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/actualites/${a.slug}`} className="card group flex flex-col overflow-hidden">
      <div className="relative h-48 bg-infinia-mist">
        {a.cover && <Image src={a.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" unoptimized={a.cover.startsWith("http")} />}
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-infinia-orange">{a.category.name}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs text-slate-500">{formatDate(a.published_at)}</p>
        <h3 className="mt-2 text-base leading-snug group-hover:text-infinia-orange">{a.title}</h3>
        <p className="mt-3 line-clamp-3 text-sm text-infinia-anthracite">{a.excerpt}</p>
      </div>
    </Link>
  );
}
