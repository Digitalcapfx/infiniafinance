"use client";

import { useRouter } from "next/navigation";

import { useAutoRefresh } from "@/lib/useAutoRefresh";

/**
 * Pages du site laissées ouvertes : contenu (produits, taux, actualités, agences…) actualisé
 * automatiquement toutes les 5 minutes, sans rechargement. `router.refresh()` ne redemande que
 * les données serveur : les saisies en cours dans les formulaires sont conservées.
 */
export default function AutoRefresh() {
  const router = useRouter();
  useAutoRefresh(() => router.refresh(), 5 * 60 * 1000);
  return null;
}
