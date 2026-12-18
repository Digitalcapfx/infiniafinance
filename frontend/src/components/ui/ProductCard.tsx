import { ArrowRight } from "lucide-react";
import Link from "next/link";

import ProductIcon from "./ProductIcon";

export default function ProductCard({
  href, icon, name, tagline, meta, target, className = "",
}: { href: string; icon: string; name: string; tagline: string; meta?: string; target?: string; className?: string }) {
  return (
    <Link href={href} className={`card group flex h-full flex-col p-6 ${className} transition hover:-translate-y-1 hover:border-infinia-cyan`}>
      <ProductIcon name={icon} />
      <h3 className="mt-5 text-lg">{name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-infinia-anthracite">{tagline}</p>
      {target && <p className="mt-3 text-xs text-slate-500">Pour : {target}</p>}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        {meta && <span className="text-sm font-semibold text-infinia-blue">{meta}</span>}
        <ArrowRight size={18} className="text-infinia-orange transition group-hover:translate-x-1" aria-hidden />
      </div>
    </Link>
  );
}
