// Recherche de photos libres sur Openverse, l'index des images sous licence
// Creative Commons (Flickr, musées, banques d'images libres). Sert quand
// Wikimedia Commons n'a pas assez de photos pour une famille de lieux.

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

let blocked = false;

/** Photos libres et larges pour une recherche donnée. */
export async function openverseSearch(
  query: string,
  pages = 3,
): Promise<Map<string, FileInfo>> {
  const out = new Map<string, FileInfo>();
  for (let page = 1; page <= pages; page++) {
    const params = new URLSearchParams({
      q: query,
      license: "by,by-sa,cc0,pdm",
      aspect_ratio: "wide",
      mature: "false",
      page_size: "20",
      page: String(page),
    });
    // Accès anonyme : 20 appels par minute, 200 par jour. Un appel toutes
    // les 3,5 s reste sous la première limite. Si la limite du jour tombe,
    // Openverse est laissé de côté pour le reste de l'exécution.
    if (blocked) return out;
    await sleep(3500);
    const res = await fetch(`https://api.openverse.org/v1/images/?${params}`, {
      headers: { "User-Agent": UA },
    }).catch(() => null);
    if (res?.status === 429) {
      blocked = true;
      console.log(`Openverse : limite atteinte à « ${query} », arrêt.`);
      return out;
    }
    const results: OpenverseImage[] = res?.ok
      ? (((await res.json()) as { results?: OpenverseImage[] }).results ?? [])
      : [];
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
