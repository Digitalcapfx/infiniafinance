"use client";

import { useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";
import { enqueue, isNetworkError } from "@/lib/outbox";
import type { Agency } from "@/lib/types";

import { Field, FormAlert, SelectField, TextArea } from "./Field";

const SUBJECTS = [
  { value: "information", label: "Demande d'information" },
  { value: "epargne", label: "Épargne" },
  { value: "credit", label: "Crédit" },
  { value: "digital", label: "Services numériques" },
  { value: "reclamation", label: "Réclamation" },
  { value: "partenariat", label: "Partenariat" },
];

export default function ContactForm({ agencies }: { agencies: Agency[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<"" | "sent" | "queued">("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!data.agency) delete data.agency;
    setLoading(true);
    setErrors({});
    setDone("");
    const queue = () => {
      // Hors ligne : contrôle minimal puis mise en file, envoi automatique au retour du réseau.
      const missing = ["full_name", "phone", "message"].filter((k) => !String(data[k] ?? "").trim());
      if (missing.length) {
        setErrors(Object.fromEntries(missing.map((k) => [k, "Ce champ est obligatoire."])));
        return;
      }
      enqueue("contact", data);
      setDone("queued");
      form.reset();
    };
    try {
      if (!navigator.onLine) return queue();
      await clientFetch("/contact/", { method: "POST", body: JSON.stringify(data) });
      setDone("sent");
      form.reset();
    } catch (err) {
      if (isNetworkError(err)) queue();
      else setErrors(fieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8" noValidate>
      {done === "sent" && <FormAlert kind="success" message="Message envoyé. Notre service client vous répond rapidement." />}
      {done === "queued" && <FormAlert kind="success" message="Vous êtes hors ligne : votre message est enregistré sur cet appareil et sera envoyé automatiquement dès le retour de la connexion." />}
      <FormAlert message={errors._} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom complet" name="full_name" required error={errors.full_name} autoComplete="name" />
        <Field label="Téléphone" name="phone" type="tel" required error={errors.phone} autoComplete="tel" placeholder="6XX XX XX XX" />
        <Field label="E-mail" name="email" type="email" error={errors.email} autoComplete="email" />
        <SelectField label="Objet" name="subject" options={SUBJECTS} error={errors.subject} />
      </div>
      <SelectField label="Agence concernée (facultatif)" name="agency"
        options={[{ value: "", label: "— Aucune en particulier —" }, ...agencies.map((a) => ({ value: String(a.id), label: a.name }))]} />
      <TextArea label="Votre message" name="message" required error={errors.message} />
      <button disabled={loading} className="btn-primary">{loading ? "Envoi…" : "Envoyer le message"}</button>
    </form>
  );
}
