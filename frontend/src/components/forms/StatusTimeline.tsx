import { formatDate } from "@/lib/format";
import type { StatusStep } from "@/lib/types";

export default function StatusTimeline({ steps }: { steps: StatusStep[] }) {
  return (
    <ol className="mt-6 space-y-4 border-l-2 border-infinia-cyan/40 pl-5">
      {steps.map((s, i) => (
        <li key={i} className="relative">
          <span className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ${i === steps.length - 1 ? "bg-infinia-orange" : "bg-infinia-cyan"}`} />
          <p className="text-sm font-semibold text-infinia-night">{s.status_label}</p>
          <p className="text-xs text-slate-500">{formatDate(s.created_at)}</p>
          {s.comment && <p className="mt-1 text-sm text-infinia-anthracite">{s.comment}</p>}
        </li>
      ))}
    </ol>
  );
}
