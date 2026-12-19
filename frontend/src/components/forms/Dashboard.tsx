"use client";

import { Bell, FileText, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { useAutoRefresh } from "@/lib/useAutoRefresh";

import { fieldErrors } from "@/lib/api";
import { formatDate, formatFCFA } from "@/lib/format";
import type { MyRequest, Paginated } from "@/lib/types";

import { useAuth } from "./AuthProvider";
import { Field, FormAlert } from "./Field";
import StatusTimeline from "./StatusTimeline";

interface Notif { id: number; title: string; message: string; is_read: boolean; created_at: string }

/** Tableau de bord de l'espace client (CDC §4.9). */
export default function Dashboard() {
  const { user, ready, logout, authFetch } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"demandes" | "notifications" | "profil">("demandes");
  const [reqs, setReqs] = useState<{ accounts: MyRequest[]; credits: MyRequest[] } | null>(null);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [pwdMsg, setPwdMsg] = useState<{ ok?: boolean; msg?: string }>({});

  useEffect(() => {
    if (ready && !user) router.replace("/espace-client");
  }, [ready, user, router]);

  const load = useCallback((first = false) => {
    authFetch<{ accounts: MyRequest[]; credits: MyRequest[] }>("/demandes/mes-demandes/").then(setReqs)
      .catch(() => { if (first) setReqs({ accounts: [], credits: [] }); });
    authFetch<Paginated<Notif>>("/notifications/").then((p) => setNotifs(p.results)).catch(() => {});
  }, [authFetch]);

  useEffect(() => {
    if (user) load(true);
  }, [user, load]);

  // Statut des demandes et notifications actualisés automatiquement (toutes les 60 s).
  useAutoRefresh(() => load(), 60 * 1000, !!user);

  if (!user) return <p className="text-center text-sm text-slate-500">Chargement…</p>;

  const all = [...(reqs?.credits ?? []), ...(reqs?.accounts ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const unread = notifs.filter((n) => !n.is_read).length;

  const changePwd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await authFetch("/auth/password/change/", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      setPwdMsg({ ok: true, msg: "Mot de passe modifié." });
      form.reset();
    } catch (err) {
      setPwdMsg({ ok: false, msg: Object.values(fieldErrors(err))[0] });
    }
  };

  const markRead = async (id: number) => {
    await authFetch(`/notifications/${id}/`, { method: "PATCH", body: JSON.stringify({ is_read: true }) }).catch(() => {});
    setNotifs((ns) => ns.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      <aside className="card h-fit p-6">
        <p className="eyebrow">Bienvenue</p>
        <p className="mt-2 font-display text-lg text-infinia-blue">{user.first_name || user.email}</p>
        {user.client_number && <p className="text-xs text-slate-500">N° client : {user.client_number}</p>}
        <nav className="mt-6 space-y-1 text-sm font-semibold">
          {([["demandes", "Mes demandes", FileText], ["notifications", `Notifications${unread ? ` (${unread})` : ""}`, Bell],
            ["profil", "Mon profil", UserRound]] as const).map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 ${tab === k ? "bg-infinia-mist text-infinia-blue" : "hover:bg-slate-50"}`}>
              <Icon size={16} aria-hidden /> {l}
            </button>
          ))}
          <button onClick={() => { logout(); router.push("/"); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-red-600 hover:bg-red-50">
            <LogOut size={16} aria-hidden /> Déconnexion
          </button>
        </nav>
      </aside>

      <section className="lg:col-span-3">
        {tab === "demandes" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-3">
              <Link href="/demande-credit" className="btn-accent">Nouvelle demande de crédit</Link>
              <Link href="/ouvrir-un-compte" className="btn-outline">Ouvrir un compte</Link>
            </div>
            {reqs && all.length === 0 && (
              <div className="card p-8 text-sm text-infinia-anthracite">
                Aucune demande pour le moment. Les demandes faites avec votre adresse e-mail apparaissent ici.
              </div>
            )}
            {all.map((r) => (
              <article key={r.reference} className="card p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">{r.reference}</p>
                    <h3 className="mt-1 text-lg">
                      {r.product_name ?? `Ouverture de compte ${r.account_type ?? ""}`}
                    </h3>
                    {r.amount && <p className="text-sm text-infinia-anthracite">{formatFCFA(r.amount)} sur {r.duration} mois</p>}
                    <p className="text-xs text-slate-500">Déposée le {formatDate(r.created_at)}</p>
                  </div>
                  <span className="rounded-full bg-infinia-cyan-soft px-3 py-1 text-xs font-semibold text-infinia-blue">{r.status_label}</span>
                </div>
                {r.client_message && <p className="mt-3 rounded-xl bg-orange-50 px-4 py-3 text-sm">{r.client_message}</p>}
                <StatusTimeline steps={r.history} />
              </article>
            ))}
          </div>
        )}

        {tab === "notifications" && (
          <div className="space-y-3">
            {notifs.length === 0 && <div className="card p-8 text-sm">Aucune notification.</div>}
            {notifs.map((n) => (
              <button key={n.id} onClick={() => markRead(n.id)} className={`card block w-full p-5 text-left ${n.is_read ? "opacity-70" : "border-infinia-cyan"}`}>
                <p className="font-semibold text-infinia-blue">{n.title}</p>
                <p className="mt-1 text-sm text-infinia-anthracite">{n.message}</p>
                <p className="mt-2 text-xs text-slate-500">{formatDate(n.created_at)}</p>
              </button>
            ))}
          </div>
        )}

        {tab === "profil" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-6 text-sm">
              <h3 className="mb-4 text-lg">Mes informations</h3>
              <dl className="space-y-2">
                <div><dt className="text-slate-500">Nom</dt><dd>{user.first_name} {user.last_name}</dd></div>
                <div><dt className="text-slate-500">E-mail</dt><dd>{user.email}</dd></div>
                <div><dt className="text-slate-500">Téléphone</dt><dd>{user.phone || "—"}</dd></div>
                <div><dt className="text-slate-500">Client depuis</dt><dd>{formatDate(user.date_joined)}</dd></div>
              </dl>
            </div>
            <form onSubmit={changePwd} className="card space-y-4 p-6">
              <h3 className="text-lg">Changer mon mot de passe</h3>
              <FormAlert kind={pwdMsg.ok ? "success" : "error"} message={pwdMsg.msg} />
              <Field label="Mot de passe actuel" name="old_password" type="password" required autoComplete="current-password" />
              <Field label="Nouveau mot de passe" name="new_password" type="password" required autoComplete="new-password" />
              <button className="btn-primary">Mettre à jour</button>
            </form>
            <div className="card p-6 text-sm md:col-span-2">
              <h3 className="text-lg">Supprimer mon compte</h3>
              <p className="mt-2 text-infinia-anthracite">
                Vous pouvez demander la suppression de votre compte en ligne et des données associées. Cette action est
                définitive.
              </p>
              <Link href="/suppression-compte" className="mt-4 inline-flex font-semibold text-red-600 hover:text-red-700">
                Demander la suppression de mon compte
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
