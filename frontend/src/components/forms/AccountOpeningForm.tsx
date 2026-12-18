"use client";

import { useRef, useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";
import type { SavingsProduct } from "@/lib/types";

import { Field, FormAlert, SelectField } from "./Field";
import FileDrop from "./FileDrop";
import Stepper from "./Stepper";
import SuccessCard from "./SuccessCard";

const STEPS = ["Type de compte", "Vos informations", "Pièces & validation"];
const FIELDS_BY_STEP = [
  ["account_type", "savings_product", "company_name"],
  ["first_name", "last_name", "phone", "email", "birth_date", "id_number", "city", "address", "activity", "monthly_income"],
  ["documents", "consent"],
];

/** Ouverture de compte en ligne (CDC §4.5) : choix, informations, pièces, accusé de réception. */
export default function AccountOpeningForm({ savings, defaultType = "particulier" }: {
  savings: SavingsProduct[]; defaultType?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [type, setType] = useState(defaultType);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);

  const next = () => {
    const form = formRef.current!;
    const invalid = Array.from(form.querySelectorAll<HTMLInputElement>(`[data-step="${step}"] [required]`)).find((el) => !el.checkValidity());
    if (invalid) return invalid.reportValidity();
    setStep((s) => s + 1);
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    for (const [k, v] of Array.from(fd.entries())) if (v === "") fd.delete(k);
    fd.set("consent", fd.get("consent") ? "true" : "false");
    files.forEach((f) => fd.append("documents", f));
    setLoading(true);
    setErrors({});
    try {
      const r = await clientFetch<{ reference: string }>("/demandes/ouverture-compte/", { method: "POST", body: fd });
      setReference(r.reference);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const errs = fieldErrors(err);
      setErrors(errs);
      const bad = FIELDS_BY_STEP.findIndex((f) => f.some((k) => k in errs));
      if (bad >= 0) setStep(bad);
    } finally {
      setLoading(false);
    }
  };

  if (reference) return <SuccessCard reference={reference} title="Demande d'ouverture de compte reçue" />;

  return (
    <form ref={formRef} onSubmit={submit} className="card p-6 sm:p-10" noValidate={step < 2}>
      <Stepper steps={STEPS} current={step} />
      <FormAlert message={errors._} />

      <div data-step="0" hidden={step !== 0} className="space-y-6">
        <fieldset>
          <legend className="field-label">Quel compte souhaitez-vous ouvrir ? <span className="text-infinia-orange">*</span></legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {[["particulier", "Particulier", "Commerçant, artisan, salarié…"], ["entreprise", "Entreprise", "Société, GIC, association"],
              ["junior", "Junior", "Pour votre enfant (0–17 ans)"]].map(([v, l, d]) => (
              <label key={v} className={`cursor-pointer rounded-2xl border-2 p-4 transition ${type === v ? "border-infinia-orange bg-orange-50/40" : "border-slate-200 hover:border-infinia-cyan"}`}>
                <input type="radio" name="account_type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
                <span className="block font-semibold text-infinia-blue">{l}</span>
                <span className="text-xs text-infinia-anthracite">{d}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <SelectField label="Produit d'épargne souhaité" name="savings_product" error={errors.savings_product}
          options={[{ value: "", label: "— Je souhaite être conseillé(e) —" }, ...savings.map((s) => ({ value: String(s.id), label: s.name }))]} />
        {type === "entreprise" && <Field label="Raison sociale" name="company_name" required error={errors.company_name} />}
      </div>

      <div data-step="1" hidden={step !== 1} className="grid gap-5 sm:grid-cols-2">
        <Field label={type === "junior" ? "Prénom de l'enfant" : "Prénom"} name="first_name" required error={errors.first_name} />
        <Field label={type === "junior" ? "Nom de l'enfant" : "Nom"} name="last_name" required error={errors.last_name} />
        <Field label="Téléphone" name="phone" type="tel" required error={errors.phone} placeholder="6XX XX XX XX" />
        <Field label="E-mail" name="email" type="email" error={errors.email} />
        <Field label="Date de naissance" name="birth_date" type="date" error={errors.birth_date} />
        <Field label="N° de pièce d'identité" name="id_number" error={errors.id_number} />
        <Field label="Ville" name="city" required error={errors.city} placeholder="Douala, Yaoundé…" />
        <Field label="Quartier / adresse" name="address" error={errors.address} />
        <Field label="Activité / profession" name="activity" required error={errors.activity}
          placeholder="Couturière, commerçante, pousseur…" />
        <Field label="Revenu mensuel estimé (FCFA)" name="monthly_income" type="number" min={0} error={errors.monthly_income} />
      </div>

      <div data-step="2" hidden={step !== 2} className="space-y-6">
        <FileDrop files={files} onChange={setFiles} error={errors.documents} />
        <p className="text-xs text-infinia-anthracite">
          Recommandé : pièce d&apos;identité (recto/verso), photo, plan de localisation
          {type === "entreprise" && ", registre de commerce, NIU et statuts"}{type === "junior" && ", acte de naissance de l'enfant"}.
        </p>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-infinia-orange" />
          <span>
            J&apos;accepte qu&apos;Infinia Finance SA traite ces informations pour étudier ma demande, conformément à la
            réglementation camerounaise sur la protection des données. <span className="text-infinia-orange">*</span>
          </span>
        </label>
        {errors.consent && <p className="field-error">{errors.consent}</p>}
      </div>

      <div className="mt-10 flex justify-between gap-3">
        {step > 0 ? <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-outline">Précédent</button> : <span />}
        {step < STEPS.length - 1 ? (
          <button type="button" onClick={next} className="btn-primary">Continuer</button>
        ) : (
          <button disabled={loading} className="btn-accent">{loading ? "Envoi en cours…" : "Envoyer ma demande"}</button>
        )}
      </div>
    </form>
  );
}
