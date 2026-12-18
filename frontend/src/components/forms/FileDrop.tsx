"use client";

import { FileText, Upload, X } from "lucide-react";
import { useRef } from "react";

const MAX = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png"];

/** Sélection contrôlée des pièces justificatives (PDF/JPG/PNG, 5 Mo, 6 fichiers max). */
export default function FileDrop({
  files, onChange, error,
}: { files: File[]; onChange: (f: File[]) => void; error?: string }) {
  const ref = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const ok = Array.from(list).filter((f) => TYPES.includes(f.type) && f.size <= MAX);
    if (ok.length < list.length) alert("Certains fichiers ont été ignorés : formats PDF, JPG ou PNG de 5 Mo maximum.");
    onChange([...files, ...ok].slice(0, 6));
  };

  return (
    <div>
      <span className="field-label">Pièces justificatives</span>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files); }}
        className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-infinia-cyan/50 bg-infinia-cyan-soft/40 px-4 py-8 text-sm text-infinia-anthracite hover:border-infinia-cyan"
      >
        <Upload className="text-infinia-blue" aria-hidden />
        <span><strong className="text-infinia-blue">Cliquez</strong> ou déposez vos fichiers ici</span>
        <span className="text-xs text-slate-500">PDF, JPG ou PNG – 5 Mo max par fichier – 6 fichiers max</span>
      </button>
      <input ref={ref} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden"
        onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded-xl bg-infinia-mist px-3 py-2 text-sm">
              <span className="flex items-center gap-2 truncate"><FileText size={16} className="text-infinia-blue" aria-hidden />{f.name}</span>
              <button type="button" aria-label={`Retirer ${f.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))}>
                <X size={16} className="text-slate-500 hover:text-red-600" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
