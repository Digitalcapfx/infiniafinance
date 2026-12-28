import Motif from "@/components/ui/Motif";
import type { KeyFigure } from "@/lib/types";

export default function KeyFigures({ items }: { items: KeyFigure[] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Chiffres clés" className="fond-identite relative overflow-hidden">
      <Motif className="!w-full !opacity-20" />
      <div className="container-infinia relative grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
        {items.map((k) => (
          <div key={k.label} className="text-center">
            <p className="font-display text-2xl text-white sm:text-3xl">{k.value}</p>
            <div className="mx-auto my-3 h-0.5 w-8 bg-infinia-orange" aria-hidden />
            <p className="text-sm text-white/85">{k.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
