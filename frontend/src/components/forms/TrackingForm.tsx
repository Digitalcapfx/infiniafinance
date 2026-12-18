"use client";

import { useState } from "react";

import { useAutoRefresh } from "@/lib/useAutoRefresh";

import { clientFetch, fieldErrors } from "@/lib/api";
import type { StatusStep } from "@/lib/types";

import { Field, FormAlert } from "./Field";
import StatusTimeline from "./StatusTimeline";

interface Tracking { reference: string; status: string; status_label: string; client_message: string; history: StatusStep[] }

export default function TrackingForm() {
  const [res, setRes] = useState<Tracking | null>(null);
  const [error, setError] = useState("");

  const [query, setQuery] = useState<Record<string, FormDataEntryValue> | null>(null);

  const fetchStatus = (body: Record<string, FormDataEntryValue>) =>
    clientFetch<Tracking>("/demandes/suivi/", { method: "POST", body: JSON.stringify(body) });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setRes(null);
    setQuery(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      setRes(await fetchStatus(body));
      setQuery(body);
    } catch (err) {
      setError(Object.values(fieldErrors(err))[0]);
    }
  };

  // Statut affiché actualisé automatiquement toutes les 5 minutes (quota API dédié « suivi »).
  useAutoRefresh(async () => {
    if (query) setRes(await fetchStatus(query).catch(() => res));
  }, 5 * 60 * 1000, !!query);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={submit} className="card h-fit space-y-5 p-6 sm:p-8">
        <Field label="Référence de la demande" name="reference" required placeholder="CRD-2612-A1B2C3" />
        <Field label="Téléphone utilisé lors de la demande" name="phone" type="tel" required />
        <FormAlert message={error} />
        <button className="btn-primary">Consulter le statut</button>
      </form>
      {res && (
        <div className="card p-6 sm:p-8">
          <p className="eyebrow">Demande {res.reference}</p>
          <p className="mt-2 font-display text-xl text-infinia-blue">{res.status_label}</p>
          {res.client_message && <p className="mt-3 text-sm text-infinia-anthracite">{res.client_message}</p>}
          <StatusTimeline steps={res.history} />
        </div>
      )}
    </div>
  );
}
