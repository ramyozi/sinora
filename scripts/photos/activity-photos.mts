import { writeFileSync } from "node:fs";
import { getAllActivities } from "../../src/data/activities/index";
import { getAllCities } from "../../src/data/cities/index";
import {
  isPhotoFile,
  matchStrength,
  searchRadius,
} from "../../src/services/activities/photos/match";

// ============================================================================
// Photos Wikimedia Commons pour les lieux sans image
// ----------------------------------------------------------------------------
// Pour chaque lieu sans photo, cherche les fichiers géolocalisés autour de sa
// position et ne garde que ceux dont le nom reprend celui du lieu (voir
// match.ts). Écrit { slug: { url, page, license, artist } } dans <sortie>.
//
// Usage : tsx scripts/photos/activity-photos.mts <sortie.json> [slug ...]
// Commons limite les appels par adresse IP : à lancer dans l'action GitHub.
// ============================================================================

const API = "https://commons.wikimedia.org/w/api.php";
const UA =
  "Sinora/1.0 (https://sinora.ramzibenmansour.com; github.com/ramyozi/sinora)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface ImageInfo {
  url: string;
  descriptionurl: string;
  width: number;
  height: number;
  extmetadata?: Record<string, { value?: string }>;
}

interface ApiResponse {
  error?: { code?: string };
  query?: {
    geosearch?: { title: string; dist: number }[];
    pages?: { title: string; imageinfo?: ImageInfo[] }[];
  };
}

async function api(params: Record<string, string>): Promise<ApiResponse> {
  const url = `${API}?${new URLSearchParams({
    format: "json",
    formatversion: "2",
    maxlag: "5",
    ...params,
  })}`;
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const json = (await res.json()) as ApiResponse;
      if (json.error?.code !== "maxlag") return json;
    }
    await sleep(2000 * (attempt + 1));
  }
  throw new Error(`Commons injoignable : ${url}`);
}

interface Candidate {
  title: string;
  dist: number;
  strength: number;
}

const out = process.argv[2];
if (!out)
  throw new Error("Usage : activity-photos.mts <sortie.json> [slug ...]");
const only = new Set(process.argv.slice(3));

const cityWords = new Map(
  getAllCities().map((c) => [c.slug, [c.name.en, c.slug]]),
);
const targets = getAllActivities().filter(
  (a) =>
    !a.coverImageUrl &&
    !a.coverWikiTitle &&
    (only.size === 0 || only.has(a.slug)),
);
console.log(`${targets.length} lieux sans photo`);

// 1. Fichiers géolocalisés autour de chaque lieu, rapprochés par le nom.
const best = new Map<string, Candidate>();
let done = 0;
for (const a of targets) {
  const json = await api({
    action: "query",
    list: "geosearch",
    gsnamespace: "6",
    gscoord: `${a.coordinates.lat}|${a.coordinates.lng}`,
    gsradius: String(searchRadius(a.category)),
    gslimit: "50",
  });
  const found: Candidate[] = (json.query?.geosearch ?? [])
    .filter((g) => isPhotoFile(g.title))
    .map((g) => ({
      title: g.title,
      dist: g.dist,
      strength: matchStrength(
        g.title,
        { en: a.title.en, zh: a.title.zh },
        cityWords.get(a.citySlug) ?? [],
      ),
    }))
    .filter((c) => c.strength > 0)
    .sort((x, y) => y.strength - x.strength || x.dist - y.dist);
  if (found[0]) best.set(a.slug, found[0]);
  done += 1;
  if (done % 100 === 0)
    console.log(`${done}/${targets.length}, ${best.size} trouvées`);
  await sleep(150);
}

// 2. URL, taille, licence et auteur des fichiers retenus, par lots de 50.
const titles = [...new Set([...best.values()].map((c) => c.title))];
const info = new Map<string, ImageInfo>();
for (let i = 0; i < titles.length; i += 50) {
  const json = await api({
    action: "query",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiextmetadatafilter: "LicenseShortName|Artist",
    titles: titles.slice(i, i + 50).join("|"),
  });
  for (const p of json.query?.pages ?? []) {
    const ii = p.imageinfo?.[0];
    if (ii) info.set(p.title, ii);
  }
  await sleep(300);
}

const strip = (html = "") => html.replace(/<[^>]+>/g, "").trim();
const result: Record<
  string,
  { url: string; page: string; license: string; artist: string }
> = {};
for (const [slug, c] of [...best].sort(([a], [b]) => a.localeCompare(b))) {
  const ii = info.get(c.title);
  // Trop petites pour une vignette de carte : on garde la vignette dessinée.
  if (!ii || ii.width < 480 || ii.height < 320) continue;
  const meta = ii.extmetadata ?? {};
  result[slug] = {
    url: ii.url,
    page: ii.descriptionurl,
    license: strip(meta.LicenseShortName?.value),
    artist: strip(meta.Artist?.value).slice(0, 120),
  };
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
console.log(`${Object.keys(result).length} photos écrites dans ${out}`);
