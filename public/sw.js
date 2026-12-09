// Augmenter VERSION pour forcer le renouvellement des caches à la prochaine mise en ligne.
const VERSION = "v3";
const STATIC_CACHE = `ep-static-${VERSION}`;
const PAGES_CACHE = `ep-pages-${VERSION}`;
const OFFLINE_URL = "/hors-ligne";
const NETWORK_TIMEOUT_MS = 5000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll([OFFLINE_URL, "/icons/icon-192.png"]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => name !== STATIC_CACHE && name !== PAGES_CACHE).map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isStaticPath(url.pathname)) {
    event.respondWith(cacheFirst(request));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(event, url));
  }
});

function isStaticPath(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.startsWith("/icons/") || pathname.startsWith("/images/") || pathname.endsWith(".pdf");
}

// F6.4 : à la demande de l'app, enregistre des pages même pas encore visitées, avec leurs scripts et styles.
self.addEventListener("message", (event) => {
  if (event.data?.type === "enregistrer" && Array.isArray(event.data.urls)) {
    event.waitUntil(saveForOffline(event.data.urls));
  }
});

async function saveForOffline(urls) {
  const [pages, statics] = await Promise.all([caches.open(PAGES_CACHE), caches.open(STATIC_CACHE)]);
  for (const path of urls) {
    try {
      const url = new URL(path, self.location.origin);
      if (url.origin !== self.location.origin) continue;
      const response = await fetch(url, { cache: "no-store" });
      // Une redirection signifie que la session est terminée : rien de personnel à garder.
      if (!response.ok || response.redirected) continue;
      if (isStaticPath(url.pathname)) {
        await statics.put(url, response);
        continue;
      }
      await pages.put(url.origin + url.pathname, response.clone());
      const assets = (await response.text()).match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [];
      for (const asset of new Set(assets)) {
        if (!(await statics.match(asset))) await statics.add(asset).catch(() => undefined);
      }
    } catch {
      // Réseau coupé en cours de route : on garde ce qui a déjà été enregistré.
    }
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC_CACHE)).put(request, response.clone());
  return response;
}

// F6.4 : le réseau d'abord pour avoir les données à jour, la dernière version visitée sinon.
async function networkFirstPage(event, url) {
  const cache = await caches.open(PAGES_CACHE);
  const key = url.origin + url.pathname;

  const network = fetch(event.request).then((response) => {
    if (response.ok && response.type === "basic") cache.put(key, response.clone());
    return response;
  });
  event.waitUntil(network.catch(() => undefined));

  const cached = await cache.match(key);
  if (!cached) return network.catch(async () => (await caches.match(OFFLINE_URL)) ?? Response.error());

  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NETWORK_TIMEOUT_MS));
  try {
    return (await Promise.race([network, timeout])) ?? cached;
  } catch {
    return cached;
  }
}

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title ?? "Exercice de Prière", {
      body: data.body ?? "",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      lang: "fr",
      tag: "rappel-quotidien",
      data: { url: data.url ?? "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url ?? "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const open = windows[0];
      if (open) {
        await open.navigate(target).catch(() => undefined);
        return open.focus();
      }
      return self.clients.openWindow(target);
    }),
  );
});
