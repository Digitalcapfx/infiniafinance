"use client";

import { useEffect, useRef } from "react";

/**
 * Relance `refresh` automatiquement : toutes les `periodMs` quand l'onglet est visible et en
 * ligne, au retour sur l'onglet (si la dernière actualisation est plus ancienne que la période)
 * et au retour de la connexion. Ne fait rien tant que `enabled` est faux.
 */
export function useAutoRefresh(refresh: () => unknown, periodMs: number, enabled = true) {
  const fn = useRef(refresh);
  fn.current = refresh;

  useEffect(() => {
    if (!enabled) return;
    let last = Date.now();
    const run = () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      last = Date.now();
      void fn.current();
    };
    const timer = window.setInterval(run, periodMs);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last >= periodMs) run();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", run);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", run);
    };
  }, [periodMs, enabled]);
}
