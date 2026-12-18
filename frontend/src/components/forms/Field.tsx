import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { PasswordInput } from "./PasswordInput";

interface Base { label: string; name: string; error?: string; hint?: string }

export function Field({ label, name, error, hint, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const Input = props.type === "password" ? PasswordInput : "input";
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label} {props.required && <span className="text-infinia-orange">*</span>}
      </label>
      <Input id={name} name={name} className="field-input" aria-invalid={!!error}
        aria-describedby={error ? `${name}-err` : undefined} {...props} />
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${name}-err`} className="field-error">{error}</p>}
    </div>
  );
}

export function SelectField({
  label, name, error, options, ...props
}: Base & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label} {props.required && <span className="text-infinia-orange">*</span>}
      </label>
      <select id={name} name={name} className="field-input" aria-invalid={!!error} {...props}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function TextArea({ label, name, error, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label} {props.required && <span className="text-infinia-orange">*</span>}
      </label>
      <textarea id={name} name={name} rows={4} className="field-input" aria-invalid={!!error} {...props} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function FormAlert({ message, kind = "error" }: { message?: string; kind?: "error" | "success" }) {
  if (!message) return null;
  const cls = kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800";
  return <div role="alert" className={`rounded-xl border px-4 py-3 text-sm ${cls}`}>{message}</div>;
}
