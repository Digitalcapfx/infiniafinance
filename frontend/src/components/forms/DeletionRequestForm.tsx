"use client";

import { CheckCircle2, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { clientFetch, fieldErrors } from "@/lib/api";

import { useAuth } from "./AuthProvider";
import { Field, FormAlert, TextArea } from "./Field";

/**
 * Demande de suppression du compte en ligne et des données associées.
 * Connecté : la demande est rattachée au compte (identité déjà vérifiée). Sinon : formulaire public,
 * l'agence vérifie l'identité avant toute suppression. Pas d'envoi différé hors ligne (demande sensible).
 */
export default function DeletionRequestForm() {
  const { user, ready, authFetch } = useAuth();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!data.confirm) {
      setErrors({ confirm: "Cochez la case pour confirmer votre demande." });
      return;
    }
    delete data.confirm;
    if (!navigator.onLine) {
      setErrors({ _: "Vous êtes hors ligne. Reconnectez-vous à Internet pour envoyer votre demande." });
      return;
    }
    setLoading(true);
    setErrors({});
    try {
      const init = { method: "POST", body: JSON.stringify(data) };
      const res = user
        ? await authFetch<{ reference: string }>("/auth/suppression/", init)
        : await clientFetch<{ reference: string }>("/auth/suppression/", init);
      setReference(res.reference);
    } catch (err) {
      setErrors(fieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  if (reference) {
    return (
      <div className="card p-6 text-center sm:p-8" role="status">
        <CheckCircle2 className="mx-auto text-green-600" size={40} aria-hidden />
        <h2 className="mt-4 text-xl">Demande enregistrée</h2>
        <p className="mt-2 text-sm text-infinia-anthracite">Référence de votre demande :</p>
        <p className="mt-1 font-display text-2xl text-infinia-blue">{reference}</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-infinia-anthracite">
          Notre service client la traite et peut vous contacter pour vérifier votre identité. Vous recevrez une
          confirmation dès que vos données auront été supprimées. Conservez cette référence.
        </p>
        <Link href="/" className="btn-outline mt-6">Retour à l&apos;accueil</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8" noValidate>
      <FormAlert message={errors._} />
      {ready && user ? (
        <div className="flex items-start gap-3 rounded-xl bg-infinia-mist p-4 text-sm">
          <UserRound className="mt-0.5 shrink-0 text-infinia-blue" size={18} aria-hidden />
          <p>
            Vous êtes connecté(e) avec <strong>{user.email}</strong>. La demande concerne ce compte et toutes les
            données qui y sont liées.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-infinia-anthracite">
            Vous avez un compte en ligne ?{" "}
            <Link href="/espace-client" className="font-semibold text-infinia-blue hover:text-infinia-orange">
              Connectez-vous
            </Link>{" "}
            puis revenez sur cette page (lien dans « Mon profil ») : votre demande sera traitée plus vite, sans
            vérification supplémentaire.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nom complet" name="full_name" required error={errors.full_name} autoComplete="name" />
            <Field label="E-mail du compte" name="email" type="email" error={errors.email} autoComplete="email"
              hint="E-mail ou téléphone obligatoire" />
            <Field label="Téléphone" name="phone" type="tel" error={errors.phone} autoComplete="tel" placeholder="6XX XX XX XX" />
            <Field label="Numéro client (facultatif)" name="client_number" error={errors.client_number} />
          </div>
        </>
      )}
      <TextArea label="Motif (facultatif)" name="reason" error={errors.reason} rows={3} />
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="confirm" value="1" className="mt-1 h-4 w-4 accent-infinia-orange" />
        <span>
          Je demande la suppression de mon compte en ligne et des données associées. Je comprends que cette suppression
          est définitive. <span className="text-infinia-orange">*</span>
        </span>
      </label>
      {errors.confirm && <p className="field-error">{errors.confirm}</p>}
      <button disabled={loading} className="btn-primary">{loading ? "Envoi…" : "Demander la suppression"}</button>
    </form>
  );
}
