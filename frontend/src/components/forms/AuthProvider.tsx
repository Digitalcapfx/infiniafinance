"use client";

/**
 * Gestion de la session client (JWT).
 * Les jetons sont conservés en sessionStorage (effacés à la fermeture de l'onglet).
 * Voir docs/SECURITE.md pour la variante « cookies httpOnly » recommandée en production.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { clientFetch } from "@/lib/api";
import type { User } from "@/lib/types";

interface Tokens { access: string; refresh: string }
interface AuthCtx {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  authFetch: <T>(path: string, init?: RequestInit) => Promise<T>;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "infinia.session";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokens, setTokens] = useState<Tokens | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const save = (t: Tokens | null) => {
    setTokens(t);
    if (t) sessionStorage.setItem(KEY, JSON.stringify(t));
    else sessionStorage.removeItem(KEY);
  };

  const logout = useCallback(() => {
    save(null);
    setUser(null);
  }, []);

  const authFetch = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      if (!tokens) throw new Error("Non connecté");
      try {
        return await clientFetch<T>(path, { ...init, token: tokens.access });
      } catch (e) {
        if ((e as { status?: number }).status !== 401) throw e;
        // Jeton expiré : tentative de rafraîchissement unique
        try {
          const t = await clientFetch<Tokens>("/auth/refresh/", {
            method: "POST",
            body: JSON.stringify({ refresh: tokens.refresh }),
          });
          const next = { access: t.access, refresh: t.refresh ?? tokens.refresh };
          save(next);
          return await clientFetch<T>(path, { ...init, token: next.access });
        } catch {
          logout();
          throw e;
        }
      }
    },
    [tokens, logout],
  );

  useEffect(() => {
    const raw = sessionStorage.getItem(KEY);
    if (raw) setTokens(JSON.parse(raw));
    else setReady(true);
  }, []);

  useEffect(() => {
    if (!tokens || user) return;
    authFetch<User>("/auth/me/")
      .then(setUser)
      .catch(logout)
      .finally(() => setReady(true));
  }, [tokens, user, authFetch, logout]);

  const login = async (email: string, password: string) => {
    const data = await clientFetch<Tokens & { user: User }>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    save({ access: data.access, refresh: data.refresh });
    setUser(data.user);
    setReady(true);
  };

  return <Ctx.Provider value={{ user, ready, login, logout, authFetch }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
