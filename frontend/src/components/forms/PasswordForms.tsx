"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";

import { Field, FormAlert } from "./Field";

export function ForgotPasswordForm() {
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const r = await clientFetch<{ detail: string }>("/auth/password/reset/", {
      method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    }).catch((err) => ({ detail: Object.values(fieldErrors(err))[0] }));
    setMsg(r.detail);
  };
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-8">
      <FormAlert kind="success" message={msg} />
      <Field label="Votre adresse e-mail" name="email" type="email" required />
      <button className="btn-primary w-full">Recevoir le lien</button>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const [state, setState] = useState<{ ok?: boolean; msg?: string }>({});
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    try {
      await clientFetch("/auth/password/reset/confirm/", {
        method: "POST", body: JSON.stringify({ uid: params.get("uid"), token: params.get("token"), password }),
      });
      setState({ ok: true, msg: "Mot de passe réinitialisé. Vous pouvez vous connecter." });
    } catch (err) {
      setState({ ok: false, msg: Object.values(fieldErrors(err))[0] });
    }
  };
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4 p-8">
      <FormAlert kind={state.ok ? "success" : "error"} message={state.msg} />
      <Field label="Nouveau mot de passe" name="password" type="password" required autoComplete="new-password" />
      <button className="btn-primary w-full">Valider</button>
      {state.ok && <Link href="/espace-client" className="btn-outline w-full">Se connecter</Link>}
    </form>
  );
}
