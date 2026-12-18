"use client";

import { useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";
import { enqueue, isNetworkError } from "@/lib/outbox";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ ok?: boolean; msg?: string }>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const queued = () => {
      enqueue("newsletter", { email });
      setState({ ok: true, msg: "Hors ligne : votre inscription sera envoyée dès le retour de la connexion." });
      setEmail("");
    };
    try {
      if (!navigator.onLine) return queued();
      await clientFetch("/newsletter/", { method: "POST", body: JSON.stringify({ email }) });
      setState({ ok: true, msg: "Merci ! Vous recevrez nos conseils et actualités." });
      setEmail("");
    } catch (err) {
      if (isNetworkError(err)) queued();
      else setState({ ok: false, msg: Object.values(fieldErrors(err))[0] });
    }
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex gap-2 rounded-full bg-white p-1.5">
        <label htmlFor="nl-email" className="sr-only">Adresse e-mail</label>
        <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse e-mail" className="min-w-0 flex-1 rounded-full px-4 text-sm text-infinia-night focus:outline-none" />
        <button className="btn-accent !py-2.5">S&apos;abonner</button>
      </div>
      {state.msg && <p role="status" className={`mt-3 text-sm ${state.ok ? "text-white" : "text-orange-200"}`}>{state.msg}</p>}
    </form>
  );
}
