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

/** Photos libres, larges et grandes, pour une recherche donnée. */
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
    let results: OpenverseImage[] = [];
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(
        `https://api.openverse.org/v1/images/?${params}`,
        { headers: { "User-Agent": UA } },
      ).catch(() => null);
      if (res?.ok) {
        results =
          ((await res.json()) as { results?: OpenverseImage[] }).results ?? [];
        break;
      }
      await sleep(3000 * (attempt + 1));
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
    await sleep(1000);
  }
  return out;
}
