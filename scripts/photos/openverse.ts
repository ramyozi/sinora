// Recherche de photos libres sur Openverse, l'index des images sous licence
// Creative Commons (Flickr, musées, banques d'images libres). Sert quand
// Wikimedia Commons n'a pas assez de photos pour une famille de lieux.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { type FileInfo, sleep, UA } from "./commons";

interface OpenverseImage {
  url: string;
  foreign_landing_url: string;
  creator?: string | null;
  license: string;
  license_version?: string | null;
  width?: number | null;
  height?: number | null;
  thumbnail?: string | null;
  source?: string;
}

/** « by-sa » + « 2.0 » devient « CC BY-SA 2.0 », « cc0 » devient « CC0 ». */
export function openverseLicense(code: string, version?: string | null) {
  const c = code.toLowerCase();
  if (c === "cc0") return "CC0";
  if (c === "pdm") return "Public domain";
  return `CC ${c.toUpperCase()}${version ? ` ${version}` : ""}`;
}

// Accès anonyme : 20 appels par minute et 200 par jour. Trois garde-fous :
// - chaque réponse est gardée 30 jours dans un cache (OPENVERSE_CACHE, conservé
//   entre deux exécutions par l'Action) : une recherche déjà faite ne coûte rien ;
// - un budget d'appels par exécution (OPENVERSE_BUDGET, 150 par défaut,
//   relevé dans l'Action quand un accès enregistré est configuré) ;
// - à la première limite atteinte, plus aucun appel jusqu'à la fin.
const CACHE_DAYS = 30;
const cachePath = process.env.OPENVERSE_CACHE;
let budget = Number(process.env.OPENVERSE_BUDGET ?? 150);

// Avec un accès enregistré (OPENVERSE_CLIENT_ID et OPENVERSE_CLIENT_SECRET,
// secrets de l'Action), le quota est propre au projet et bien plus large que
// celui, partagé, des appels anonymes depuis les machines de GitHub.
const clientId = process.env.OPENVERSE_CLIENT_ID;
const clientSecret = process.env.OPENVERSE_CLIENT_SECRET;
let token: Promise<string | null> | null = null;

function accessToken(): Promise<string | null> {
  if (!clientId || !clientSecret) return Promise.resolve(null);
  token ??= fetch("https://api.openverse.org/v1/auth_tokens/token/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  })
    .then(async (res) => {
      if (!res.ok) {
        console.log(
          `Openverse : jeton refusé (${res.status}), appels anonymes.`,
        );
        return null;
      }
      return (
        ((await res.json()) as { access_token?: string }).access_token ?? null
      );
    })
    .catch(() => null);
  return token;
}
let blocked = false;
let calls = 0;
let hits = 0;

type Cache = Record<string, { at: string; results: OpenverseImage[] }>;
let cache: Cache | null = null;

function loadCache(): Cache {
  if (cache) return cache;
  cache = {};
  if (cachePath && existsSync(cachePath)) {
    const limit = Date.now() - CACHE_DAYS * 86_400_000;
    const all = JSON.parse(readFileSync(cachePath, "utf8")) as Cache;
    for (const [k, v] of Object.entries(all))
      if (Date.parse(v.at) > limit) cache[k] = v;
  }
  return cache;
}

function saveCache() {
  if (!cachePath || !cache) return;
  mkdirSync(dirname(cachePath), { recursive: true });
  writeFileSync(cachePath, JSON.stringify(cache));
}

/** Bilan des appels, à afficher en fin d'exécution. */
export function openverseStats() {
  return { calls, cached: hits, blocked };
}

/** Photos libres et larges pour une recherche donnée. */
export async function openverseSearch(
  query: string,
  pages = 3,
): Promise<Map<string, FileInfo>> {
  const out = new Map<string, FileInfo>();
  const known = loadCache();
  for (let page = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      q: query,
      license: "by,by-sa,cc0,pdm",
      aspect_ratio: "wide",
      mature: "false",
      page_size: "20",
      page: String(page),
    });
    const key = params.toString();
    let results = known[key]?.results;
    if (results) hits++;
    else {
      if (blocked || budget <= 0) return out;
      const bearer = await accessToken();
      // Anonyme : 20 appels par minute. Avec un accès : bien plus.
      await sleep(bearer ? 1000 : 3500);
      budget--;
      calls++;
      const res = await fetch(
        `https://api.openverse.org/v1/images/?${params}`,
        {
          headers: {
            "User-Agent": UA,
            ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
          },
        },
      ).catch(() => null);
      if (res?.status === 429) {
        blocked = true;
        console.log(`Openverse : limite atteinte à « ${query} », arrêt.`);
        return out;
      }
      if (!res?.ok) return out;
      results =
        ((await res.json()) as { results?: OpenverseImage[] }).results ?? [];
      known[key] = { at: new Date().toISOString(), results };
      saveCache();
    }
    for (const r of results) {
      out.set(`openverse:${r.foreign_landing_url}`, {
        url: r.url,
        page: r.foreign_landing_url,
        width: r.width ?? 0,
        height: r.height ?? 0,
        license: openverseLicense(r.license, r.license_version),
        artist: r.creator?.trim() ?? "",
        thumb: r.thumbnail ?? r.url,
      });
    }
    if (results.length < 20) break;
  }
  return out;
}

/**
 * Titre Commons (« File:... ») d'une photo qu'Openverse a trouvée sur
 * Commons : elle se traite alors comme un fichier Commons (vignette, crédit,
 * affichage par le relais du site).
 */
export function commonsTitle(url: string): string | null {
  const m = url.match(
    /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?\w\/\w\w\/([^/?#]+)/,
  );
  return m ? `File:${decodeURIComponent(m[1]).replace(/_/g, " ")}` : null;
}
