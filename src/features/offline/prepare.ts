// Préparation hors ligne : télécharge les pages d'un voyage et ce qu'elles
// affichent dans les caches lus par le service worker (public/sw.js).

import { pageAssets } from "./trip-urls";

export const OFFLINE_CACHES = {
  pages: "sinora-pages",
  static: "sinora-static",
  media: "sinora-media",
} as const;

export interface PrepareResult {
  pages: number;
  files: number;
  bytes: number;
  failed: number;
}

export function offlineSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "caches" in window &&
    "serviceWorker" in navigator
  );
}

async function store(cacheName: string, url: string): Promise<Response | null> {
  try {
    const response = await fetch(url, { credentials: "same-origin" });
    if (!response.ok) return null;
    const cache = await caches.open(cacheName);
    await cache.put(url, response.clone());
    return response;
  } catch {
    return null;
  }
}

async function size(response: Response): Promise<number> {
  const header = Number(response.headers.get("content-length"));
  if (header > 0) return header;
  return (await response.clone().arrayBuffer()).byteLength;
}

export async function prepareOffline(
  pageUrls: string[],
  onProgress: (done: number, total: number) => void,
): Promise<PrepareResult> {
  const result: PrepareResult = { pages: 0, files: 0, bytes: 0, failed: 0 };
  const assets = new Set<string>();
  let done = 0;
  let total = pageUrls.length;

  for (const url of pageUrls) {
    const response = await store(OFFLINE_CACHES.pages, url);
    done++;
    if (!response) {
      result.failed++;
    } else {
      result.pages++;
      const html = await response.clone().text();
      result.bytes += new Blob([html]).size;
      for (const asset of pageAssets(html)) assets.add(asset);
      total = pageUrls.length + assets.size;
    }
    onProgress(done, total);
  }

  for (const asset of assets) {
    const cacheName = asset.startsWith("/media/")
      ? OFFLINE_CACHES.media
      : OFFLINE_CACHES.static;
    const cache = await caches.open(cacheName);
    const cached = await cache.match(asset);
    const response = cached ?? (await store(cacheName, asset));
    done++;
    if (response) {
      result.files++;
      result.bytes += await size(response);
    } else {
      result.failed++;
    }
    onProgress(done, total);
  }
  return result;
}

// Mémo par voyage : date et taille de la dernière préparation.
const META_KEY = "sinora.offline.v1";

export interface OfflineMeta {
  preparedAt: string;
  bytes: number;
  pages: number;
}

export function readOfflineMeta(tripId: string): OfflineMeta | null {
  try {
    const all = JSON.parse(localStorage.getItem(META_KEY) ?? "{}");
    return all[tripId] ?? null;
  } catch {
    return null;
  }
}

export function writeOfflineMeta(tripId: string, meta: OfflineMeta): void {
  try {
    const all = JSON.parse(localStorage.getItem(META_KEY) ?? "{}");
    all[tripId] = meta;
    localStorage.setItem(META_KEY, JSON.stringify(all));
  } catch {
    // Stockage indisponible : la préparation reste valable, sans mémo.
  }
}
