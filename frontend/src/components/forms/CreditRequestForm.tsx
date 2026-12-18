"use client";

import { useMemo, useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";
import { formatFCFA } from "@/lib/format";
import type { CreditProduct } from "@/lib/types";

import { Field, FormAlert, SelectField, TextArea } from "./Field";
import FileDrop from "./FileDrop";
import SuccessCard from "./SuccessCard";

/** Pré-demande de crédit en ligne avec pièces justificatives (CDC §4.3). */
export default function CreditRequestForm({ products, initial }: {
  products: CreditProduct[]; initial: { produit?: string; montant?: string; duree?: string };
}) {
  const [slug, setSlug] = useState(initial.produit ?? products[0]?.slug ?? "");
  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    for (const [k, v] of Array.from(fd.entries())) if (v === "") fd.delete(k);
    fd.set("consent", fd.get("consent") ? "true" : "false");
    fd.set("is_client", fd.get("is_client") ? "true" : "false");
    files.forEach((f) => fd.append("documents", f));
    setLoading(true);
    setErrors({});
    try {
      const r = await clientFetch<{ reference: string }>("/demandes/credit/", { method: "POST", body: fd });
      setReference(r.reference);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrors(fieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  if (reference) return <SuccessCard reference={reference} title="Pré-demande de crédit reçue" />;

  return (
    <form onSubmit={submit} className="card space-y-8 p-6 sm:p-10">
      <FormAlert message={errors._} />
      <section className="space-y-5">
        <h2 className="text-lg">1. Votre projet</h2>
        <SelectField label="Type de crédit" name="product" value={slug} onChange={(e) => setSlug(e.target.value)} required
          error={errors.product} options={products.map((p) => ({ value: p.slug, label: p.name }))} />
        {product && (
          <p className="rounded-xl bg-infinia-mist px-4 py-3 text-xs text-infinia-anthracite">
            De {formatFCFA(product.min_amount)} à {formatFCFA(product.max_amount)}, sur {product.min_duration} à{" "}
            {product.max_duration} mois. {product.eligibility}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Montant souhaité (FCFA)" name="amount" type="number" required min={product?.min_amount}
            max={product?.max_amount} defaultValue={initial.montant} error={errors.amount} />
          <Field label="Durée (mois)" name="duration" type="number" required min={product?.min_duration}
            max={product?.max_duration} defaultValue={initial.duree} error={errors.duration} />
        </div>
        <TextArea label="Objet du financement" name="purpose" required error={errors.purpose}
          placeholder="Ex. : achat d'une machine à coudre, renouvellement du stock de pagnes…" />
      </section>

      <section className="space-y-5">
        <h2 className="text-lg">2. Vos informations</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Prénom" name="first_name" required error={errors.first_name} autoComplete="given-name" />
          <Field label="Nom" name="last_name" required error={errors.last_name} autoComplete="family-name" />
          <Field label="Téléphone" name="phone" type="tel" required error={errors.phone} autoComplete="tel" />
          <Field label="E-mail" name="email" type="email" error={errors.email} autoComplete="email" />
          <Field label="Ville" name="city" required error={errors.city} />
          <Field label="Activité / profession" name="activity" required error={errors.activity}
            placeholder="Commerçante, couturier, pousseur…" />
          <Field label="Revenu mensuel estimé (FCFA)" name="monthly_income" type="number" min={0} error={errors.monthly_income} />
          <label className="flex items-center gap-3 self-end pb-3 text-sm">
            <input type="checkbox" name="is_client" className="h-4 w-4 accent-infinia-orange" /> Je suis déjà client Infinia
          </label>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg">3. Pièces justificatives</h2>
        {product && product.required_documents.length > 0 && (
          <ul className="list-inside list-disc text-sm text-infinia-anthracite">
            {product.required_documents.map((d) => <li key={d}>{d}</li>)}
          </ul>
        )}
        <FileDrop files={files} onChange={setFiles} error={errors.documents} />
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-infinia-orange" />
          <span>J&apos;accepte le traitement de mes données pour l&apos;étude de ma demande. <span className="text-infinia-orange">*</span></span>
        </label>
        {errors.consent && <p className="field-error">{errors.consent}</p>}
      </section>

      <button disabled={loading} className="btn-accent w-full sm:w-auto">{loading ? "Envoi en cours…" : "Envoyer ma pré-demande"}</button>
    </form>
  );
}
