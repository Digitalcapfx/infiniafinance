/**
 * Infinia Finance – service worker (mode hors ligne).
 *
 * Configuration injectée par /sw.js (src/app/sw.js/route.ts) : self.__INFINIA__ =
 *   { version, pages, assets, offline }
 *
 * Stratégies :
 *   - Pages (navigation)          : réseau d'abord (délai 4 s), sinon copie en cache, sinon page /hors-ligne.
 *   - /_next/static/* (JS, CSS, polices) : cache d'abord (fichiers immuables, nom haché).
 *   - Images de public/           : cache d'abord (préchargées à l'installation).
 *   - /_next/image (images optimisées) : cache puis mise à jour en arrière-plan ; hors ligne et
 *                                   absente du cache → l'image d'origine préchargée est renvoyée.
 *   - Espace client, API, autres domaines, requêtes non GET : jamais mis en cache.
 */
const CFG = self.__INFINIA__ || { version: "dev", pages: ["/"], assets: [], offline: "/hors-ligne" };

const PRECACHE = `infinia-precache-${CFG.version}`; // pages et images de cette version
const NEXT_STATIC = "infinia-next-static";            // JS/CSS/polices (noms hachés, conservés entre versions)
const RUNTIME = "infinia-runtime";                    // pages visitées et images optimisées
const RUNTIME_MAX = 200;
const NEXT_STATIC_MAX = 400;
const NETWORK_TIMEOUT_MS = 4000;

/** Pages jamais mises en cache (données personnelles). */
const PRIVATE = [/^\/espace-client/];
/** Back-office et fichiers Django relayés par le site : jamais interceptés. */
const BACKEND = /^\/(backoffice_infinia|static|media)(\/|$)/;

const sameOrigin = (url) => url.origin === self.location.origin;
const isPrivate = (pathname) => PRIVATE.some((re) => re.test(pathname));
const isRsc = (req, url) => req.headers.get("RSC") === "1" || url.searchParams.has("_rsc");

// ---------------------------------------------------------------- installation
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(PRECACHE);
    // Images et icônes : chaque fichier est ajouté indépendamment (un échec ne bloque pas l'installation).
    await Promise.allSettled(CFG.assets.map((a) => cache.add(new Request(a, { cache: "reload" }))));
    // Pages : HTML + les fichiers /_next/static qu'elles référencent, pour s'afficher hors ligne.
    await Promise.allSettled(CFG.pages.map((p) => precachePage(p, cache)));
    // Mise à jour automatique : la nouvelle version remplace l'ancienne sans attendre un clic.
    await self.skipWaiting();
  })());
});

async function precachePage(pathname, cache) {
  const res = await fetch(new Request(pathname, { cache: "reload", credentials: "same-origin" }));
  if (!res.ok || !(res.headers.get("content-type") || "").includes("text/html")) return;
  const html = await res.clone().text();
  await cache.put(pathname, res);
  const statics = new Set();
  for (const m of html.matchAll(/["'(](\/_next\/static\/[^"'()\s]+)/g)) statics.add(m[1].replace(/\\u0026/g, "&"));
  const next = await caches.open(NEXT_STATIC);
  await Promise.allSettled([...statics].map(async (u) => { if (!(await next.match(u))) await next.add(u); }));
}

// ---------------------------------------------------------------- activation
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("infinia-precache-") && k !== PRECACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    notifyClients({ type: "OFFLINE_READY", version: CFG.version });
    warmSitemap(); // pages restantes (fiches produits, articles) en arrière-plan
  })());
});

/** Précharge en tâche de fond les pages du sitemap, sauf si l'utilisateur économise ses données. */
async function warmSitemap() {
  const conn = self.navigator && self.navigator.connection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
  try {
    const xml = await (await fetch("/sitemap.xml", { cache: "no-store" })).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => { try { return new URL(m[1]).pathname; } catch { return null; } })
      .filter((p) => p && !isPrivate(p));
    const cache = await caches.open(RUNTIME);
    for (const p of paths) {
      if (await caches.match(p)) continue;
      try { await precachePage(p, cache); } catch { /* réseau instable : on réessaiera plus tard */ }
    }
    await trim(RUNTIME, RUNTIME_MAX);
  } catch { /* sitemap indisponible */ }
}

// ---------------------------------------------------------------- messages
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting(); // anciennes versions restées « en attente »
  if (event.data === "WARM") warmSitemap();
});

async function notifyClients(msg) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(msg);
}

// ---------------------------------------------------------------- interception
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (!sameOrigin(url)) return;              // API et sites tiers : jamais interceptés
  if (BACKEND.test(url.pathname)) return;     // back-office : toujours en direct, jamais en cache
  if (isRsc(req, url)) return;                // navigation interne Next : en échec, Next recharge la page (gérée ci-dessous)

  if (req.mode === "navigate") return event.respondWith(handleNavigation(req, url));
  if (url.pathname.startsWith("/_next/static/")) return event.respondWith(cacheFirst(req, NEXT_STATIC, NEXT_STATIC_MAX));
  if (url.pathname === "/_next/image") return event.respondWith(handleNextImage(event, req, url));
  if (/\.(png|jpe?g|webp|avif|svg|gif|ico|woff2?)$/i.test(url.pathname)) return event.respondWith(cacheFirst(req, RUNTIME, RUNTIME_MAX));
});

async function handleNavigation(req, url) {
  const key = url.pathname;
  if (isPrivate(key)) {
    try { return await fetch(req); } catch { return offlinePage(); }
  }
  const network = fetch(req).then((res) => {
    if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
      const copy = res.clone();
      caches.open(RUNTIME).then((c) => c.put(key, copy)).then(() => trim(RUNTIME, RUNTIME_MAX));
    }
    return res;
  });
  network.catch(() => {});
  try {
    return await withTimeout(network, NETWORK_TIMEOUT_MS);
  } catch {
    // Réseau lent ou absent : copie en cache si elle existe, sinon on attend encore le réseau.
    const cached = await caches.match(key);
    if (cached) return cached;
    try { return await network; } catch { return offlinePage(); }
  }
}

async function offlinePage() {
  return (await caches.match(CFG.offline)) ||
    new Response("<h1>Hors ligne</h1><p>Reconnectez-vous pour consulter cette page.</p>",
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function cacheFirst(req, cacheName, max) {
  const hit = await caches.match(req, { ignoreVary: true });
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok) {
      const copy = res.clone();
      caches.open(cacheName).then((c) => c.put(req, copy)).then(() => trim(cacheName, max));
    }
    return res;
  } catch {
    return new Response("", { status: 504 });
  }
}

/** Images optimisées : cache immédiat + rafraîchissement ; repli sur l'image d'origine préchargée. */
async function handleNextImage(event, req, url) {
  const cache = await caches.open(RUNTIME);
  const hit = await cache.match(req, { ignoreVary: true });
  const network = fetch(req).then((res) => {
    if (res.ok) cache.put(req, res.clone()).then(() => trim(RUNTIME, RUNTIME_MAX));
    return res;
  });
  if (hit) {
    event.waitUntil(network.catch(() => {}));
    return hit;
  }
  try {
    return await network;
  } catch {
    const original = url.searchParams.get("url");
    const fallback = original && original.startsWith("/") ? await caches.match(original) : null;
    return fallback || new Response("", { status: 504 });
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** Limite la taille d'un cache (supprime les entrées les plus anciennes). */
async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}
