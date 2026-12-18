export default function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-8 flex flex-wrap gap-3" aria-label="Étapes du formulaire">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold
            ${i === current ? "bg-infinia-blue text-white" : i < current ? "bg-infinia-cyan-soft text-infinia-blue" : "bg-slate-100 text-slate-500"}`}>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/20">{i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}
