/* Service worker de Sinora : consultation hors ligne.
 *
 * - Pages : réseau d'abord, copie gardée en cache ; sans réseau, la copie,
 *   sinon une page « hors ligne ».
 * - Fichiers de l'application (/_next/static) et worker de carte
 *   (/maplibre, URL versionnée) : cache d'abord, ils sont immuables.
 * - Images et cartes (/media) : cache d'abord, avec un plafond d'entrées.
 *
 * Les noms de cache sont partagés avec la préparation hors ligne d'un voyage
 * (src/features/offline/prepare-trip.ts).
 */

const PAGES = "sinora-pages";
const STATIC = "sinora-static";
const MEDIA = "sinora-media";
const LIMITS = { [PAGES]: 150, [STATIC]: 600, [MEDIA]: 800 };

const OFFLINE_TEXT = {
  fr: [
    "Hors ligne",
    "Cette page n'a pas été enregistrée sur cet appareil. Les pages déjà visitées et les voyages préparés pour le hors ligne restent disponibles.",
    "Ouvrir le carnet",
  ],
  en: [
    "Offline",
    "This page hasn't been saved on this device. Pages you've already visited and trips prepared for offline use are still available.",
    "Open the journal",
  ],
  zh: [
    "离线",
    "此页面尚未保存在本设备上。已访问过的页面和已准备离线使用的行程仍可查看。",
    "打开旅行手账",
  ],
};

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, STATIC, MEDIA]);
      for (const name of await caches.keys()) {
        if (name.startsWith("sinora-") && !keep.has(name))
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const excess = keys.length - LIMITS[cacheName];
  for (let i = 0; i < excess; i++) await cache.delete(keys[i]);
}

function offlinePage(url) {
  const locale = url.pathname.split("/")[1];
  const [title, body, action] = OFFLINE_TEXT[locale] || OFFLINE_TEXT.fr;
  const lang = OFFLINE_TEXT[locale] ? locale : "fr";
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} - Sinora</title><style>body{font-family:system-ui,sans-serif;background:#faf9f7;color:#1a1714;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center}main{max-width:28rem}h1{font-size:1.5rem}a{color:#b3322a;font-weight:600}</style></head><body><main><h1>${title}</h1><p>${body}</p><p><a href="/${lang}/journal">${action}</a></p></main></body></html>`;
  return new Response(html, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      trim(PAGES);
    }
    return response;
  } catch {
    const cached =
      (await cache.match(request, { ignoreSearch: true })) ||
      (await cache.match(new URL(request.url).pathname));
    return cached || offlinePage(new URL(request.url));
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    trim(cacheName);
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/maplibre/")
  ) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }
  if (url.pathname.startsWith("/media/")) {
    event.respondWith(cacheFirst(request, MEDIA));
  }
});
