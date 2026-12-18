"use client";

import { CloudOff, Wifi } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { OUTBOX_EVENT, flushOutbox, pendingCount } from "@/lib/outbox";

type Toast = { kind: "info" | "success"; text: string } | null;

/**
 * Gestion du mode hors ligne côté interface :
 *   - enregistre le service worker (production uniquement) ;
 *   - affiche un bandeau quand la connexion est perdue / rétablie ;
 *   - met le site à jour tout seul : la nouvelle version s'active d'elle-même et la page se
 *     recharge, sauf si un formulaire est en cours de saisie (rechargement reporté au moment où
 *     l'onglet est quitté, pour ne rien perdre) ;
 *   - rejoue la file d'attente des formulaires (lib/outbox) au retour du réseau.
 */
export default function NetworkStatus() {
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [toast, setToast] = useState<Toast>(null);

  const show = useCallback((t: Toast, ms = 4000) => {
    setToast(t);
    if (t) window.setTimeout(() => setToast((cur) => (cur === t ? null : cur)), ms);
  }, []);

  // État du réseau + file d'attente
  useEffect(() => {
    setOnline(navigator.onLine);
    setPending(pendingCount());
    const goOnline = () => {
      setOnline(true);
      show({ kind: "success", text: "Connexion rétablie." });
      void flushOutbox();
    };
    const goOffline = () => setOnline(false);
    const onOutbox = (e: Event) => {
      const d = (e as CustomEvent<{ pending: number; sent?: number }>).detail;
      setPending(d.pending);
      if (d.sent && d.pending === 0) show({ kind: "success", text: "Vos envois en attente ont été transmis." }, 5000);
    };
    const onVisible = () => document.visibilityState === "visible" && void flushOutbox();
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    window.addEventListener(OUTBOX_EVENT, onOutbox);
    document.addEventListener("visibilitychange", onVisible);
    void flushOutbox();
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener(OUTBOX_EVENT, onOutbox);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [show]);

  // Service worker
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const UPDATED = "infinia-updated";
    if (sessionStorage.getItem(UPDATED)) {
      sessionStorage.removeItem(UPDATED);
      show({ kind: "success", text: "Site mis à jour." }, 3000);
    }

    // Saisie en cours dans un formulaire : on ne recharge pas sous les doigts de l'utilisateur.
    let typing = false;
    const onInput = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.("form")) typing = true;
    };
    const onSubmit = () => { typing = false; };
    document.addEventListener("input", onInput, true);
    document.addEventListener("submit", onSubmit, true);

    let reloading = false;
    const reload = () => {
      if (reloading) return;
      reloading = true;
      sessionStorage.setItem(UPDATED, "1");
      window.location.reload();
    };
    const reloadWhenHidden = () => {
      if (document.visibilityState === "hidden") reload();
    };
    const onNewVersion = () => {
      if (!typing) reload();
      else document.addEventListener("visibilitychange", reloadWhenHidden);
    };

    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "OFFLINE_READY" && !localStorage.getItem("infinia-offline-ready")) {
        localStorage.setItem("infinia-offline-ready", "1");
        show({ kind: "info", text: "Site enregistré : il reste consultable même sans connexion." }, 6000);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);

    let timer: number | undefined;
    const onVisibleCheck = (reg: ServiceWorkerRegistration) => () => {
      if (document.visibilityState === "visible") reg.update().catch(() => {});
    };
    let visibleCheck: (() => void) | undefined;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
      const hadController = !!navigator.serviceWorker.controller;
      // Une ancienne version restée « en attente » (avant la mise à jour automatique) : on l'active.
      reg.waiting?.postMessage("SKIP_WAITING");
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => {
          if (sw.state === "installed") sw.postMessage("SKIP_WAITING");
        });
      });
      // Recherche de nouvelle version : au retour sur l'onglet et toutes les 30 minutes.
      visibleCheck = onVisibleCheck(reg);
      document.addEventListener("visibilitychange", visibleCheck);
      timer = window.setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
      // Première visite : pas de rechargement (la page est déjà à jour).
      navigator.serviceWorker.addEventListener("controllerchange", () => hadController && onNewVersion());
    }).catch(() => { /* navigateur sans prise en charge ou HTTP non sécurisé */ });
    return () => {
      navigator.serviceWorker.removeEventListener("message", onMessage);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("visibilitychange", reloadWhenHidden);
      if (visibleCheck) document.removeEventListener("visibilitychange", visibleCheck);
      window.clearInterval(timer);
    };
  }, [show]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {!online && (
        <div className="pointer-events-auto flex w-full max-w-xl items-start gap-3 rounded-2xl bg-infinia-night px-4 py-3 text-sm text-white shadow-xl">
          <CloudOff size={20} className="mt-0.5 shrink-0 text-infinia-cyan" aria-hidden />
          <p>
            <strong>Vous êtes hors ligne.</strong> Les pages et images déjà enregistrées restent consultables
            et le simulateur fonctionne.{pending > 0 && ` ${pending} envoi(s) en attente partiront au retour de la connexion.`}
          </p>
        </div>
      )}
      {toast && online && (
        <div role="status" className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-lg ${toast.kind === "success" ? "bg-emerald-600 text-white" : "bg-infinia-blue text-white"}`}>
          <Wifi size={16} aria-hidden /> {toast.text}
        </div>
      )}
    </div>
  );
}
