"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";

import { useAuth } from "./AuthProvider";
import { Field, FormAlert } from "./Field";

export default function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setLoading(true);
    setErrors({});
    try {
      if (mode === "register") {
        await clientFetch("/auth/register/", { method: "POST", body: JSON.stringify(data) });
      }
      await login(data.email, data.password);
      router.push("/espace-client/tableau-de-bord");
    } catch (err) {
      const errs = fieldErrors(err);
      if (mode === "login" && (err as { status?: number }).status === 401) errs._ = "E-mail ou mot de passe incorrect.";
      setErrors(errs);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card mx-auto max-w-md p-8">
      <div className="mb-6 grid grid-cols-2 rounded-full bg-infinia-mist p-1 text-sm font-semibold">
        {(["login", "register"] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setErrors({}); }}
            className={`rounded-full py-2 ${mode === m ? "bg-white text-infinia-blue shadow" : "text-slate-500"}`}>
            {m === "login" ? "Se connecter" : "Créer un compte"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <FormAlert message={errors._} />
        {mode === "register" && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prénom" name="first_name" required error={errors.first_name} />
            <Field label="Nom" name="last_name" required error={errors.last_name} />
          </div>
        )}
        <Field label="E-mail" name="email" type="email" required autoComplete="email" error={errors.email} />
        {mode === "register" && <Field label="Téléphone" name="phone" type="tel" error={errors.phone} />}
        <Field label="Mot de passe" name="password" type="password" required error={errors.password}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          hint={mode === "register" ? "10 caractères minimum, pas uniquement des chiffres." : undefined} />
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Patientez…" : mode === "login" ? "Se connecter" : "Créer mon compte"}
        </button>
      </form>
      {mode === "login" && (
        <p className="mt-5 text-center text-sm">
          <Link href="/espace-client/mot-de-passe-oublie" className="text-infinia-blue underline-offset-2 hover:underline">
            Mot de passe oublié ?
          </Link>
        </p>
      )}
    </div>
  );
}
