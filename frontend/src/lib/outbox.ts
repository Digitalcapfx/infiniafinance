/**
 * File d'attente hors ligne (« boîte d'envoi ») pour les formulaires simples :
 * message de contact et inscription à la newsletter.
 *
 * Sans connexion, l'envoi est mémorisé sur l'appareil (localStorage) puis rejoué
 * automatiquement au retour du réseau (événement `online`, ouverture de la page,
 * retour sur l'onglet). Une entrée est supprimée dès qu'elle est envoyée.
 *
 * Les demandes de crédit et d'ouverture de compte (pièces d'identité, justificatifs)
 * ne passent PAS par cette file : ces documents sensibles ne sont jamais stockés
 * dans le navigateur.
 */
import { ApiError, clientFetch } from "./api";

export type OutboxKind = "contact" | "newsletter";

interface OutboxItem {
  id: string;
  kind: OutboxKind;
  path: string;
  body: Record<string, unknown>;
  createdAt: number;
}

const KEY = "infinia-outbox";
/** Au-delà, une entrée non envoyée est abandonnée (données personnelles : pas de conservation longue). */
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;
export const OUTBOX_EVENT = "infinia-outbox";

const PATHS: Record<OutboxKind, string> = { contact: "/contact/", newsletter: "/newsletter/" };

function read(): OutboxItem[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const items = JSON.parse(localStorage.getItem(KEY) ?? "[]") as OutboxItem[];
    return items.filter((i) => Date.now() - i.createdAt < MAX_AGE_MS);
  } catch {
    return [];
  }
}

function write(items: OutboxItem[], detail: Record<string, unknown> = {}) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(OUTBOX_EVENT, { detail: { pending: items.length, ...detail } }));
}

export const pendingCount = () => read().length;

/** Erreur réseau (et non refus de l'API) : la requête peut être mise en file. */
export const isNetworkError = (e: unknown) => !(e instanceof ApiError);

export function enqueue(kind: OutboxKind, body: Record<string, unknown>) {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
  write([...read(), { id, kind, path: PATHS[kind], body, createdAt: Date.now() }]);
}

let flushing = false;

/** Rejoue la file. S'arrête à la première erreur réseau ; une entrée refusée par l'API est abandonnée. */
export async function flushOutbox() {
  if (flushing || typeof navigator === "undefined" || !navigator.onLine) return;
  flushing = true;
  let sent = 0;
  let rejected = 0;
  try {
    for (const item of read()) {
      try {
        await clientFetch(item.path, { method: "POST", body: JSON.stringify(item.body) });
        sent++;
      } catch (e) {
        if (isNetworkError(e)) break;
        rejected++; // données refusées (ex. e-mail déjà inscrit) : inutile de réessayer
      }
      write(read().filter((i) => i.id !== item.id), { sent, rejected });
    }
  } finally {
    flushing = false;
  }
}
