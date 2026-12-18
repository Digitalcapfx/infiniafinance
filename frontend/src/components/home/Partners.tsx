import Image from "next/image";

import { logoLocal } from "@/lib/partners";
import type { Partner } from "@/lib/types";

const KIND: Record<Partner["kind"], string> = {
  paiement: "Paiement", transfert: "Transfert", institution: "Institution",
};

/** Bandeau des partenaires : logo (back-office ou fichier local), sinon nom en pavé texte. */
export default function Partners({ items }: { items: Partner[] }) {
  if (!items.length) return null;
  return (
    <section className="border-y border-slate-100 py-12">
      <div className="container-infinia">
        <p className="eyebrow text-center">Nos partenaires</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-4">
          {items.map((p) => {
            const local = logoLocal(p.name);
            const src = p.logo || local?.src;
            const body = (
              <>
                <div className="relative flex h-16 w-full items-center justify-center">
                  {src ? (
                    <Image src={src} alt={p.name} fill unoptimized={!!p.logo}
                      sizes="200px" className="object-contain" />
                  ) : (
                    <span className="font-display text-lg text-infinia-blue">{p.name}</span>
                  )}
                </div>
                <span className="mt-3 block text-[11px] uppercase tracking-widest text-slate-500">
                  {src ? p.name : KIND[p.kind]}
                </span>
              </>
            );
            return (
              <li key={p.id}
                className="flex w-[calc(50%-0.5rem)] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-5 sm:w-48 lg:w-44 text-center transition hover:border-infinia-cyan hover:shadow-md">
                {local?.bg && !p.logo ? (
                  <div className="flex w-full flex-col items-center rounded-xl px-3 py-2" style={{ background: local.bg }}>{body}</div>
                ) : body}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
