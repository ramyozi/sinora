import { readFileSync, writeFileSync } from "node:fs";
import { getAllActivities } from "../../src/data/activities/index";
import { getAllCities } from "../../src/data/cities/index";
import {
  isPhotoFile,
  matchStrength,
  searchRadius,
} from "../../src/services/activities/photos/match";
import {
  UA,
  commonsFileInfo,
  isFreeLicense,
  mediawiki,
  sleep,
} from "./commons";

// ============================================================================
// Photos des lieux, deuxième passe
// ----------------------------------------------------------------------------
// Pour les lieux encore sans photo :
// 1. étiquettes OpenStreetMap du lieu (wikidata, wikimedia_commons) ;
// 2. image principale (P18) de l'élément Wikidata ;
// 3. article Wikipédia (en, zh) géolocalisé près du lieu et portant son nom,
//    dont on garde l'image principale si elle est sur Commons.
// Seuls les fichiers Commons sous licence libre sont retenus.
//
// Usage : tsx scripts/photos/activity-photos-more.mts <sortie.json>
// ============================================================================

const out = process.argv[2];
if (!out) throw new Error("Usage : activity-photos-more.mts <sortie.json>");

const existing = JSON.parse(
  readFileSync("src/data/activities/photos.json", "utf8"),
) as Record<string, unknown>;
const cityWords = new Map(
  getAllCities().map((c) => [c.slug, [c.name.en, c.slug]]),
);
const targets = getAllActivities().filter(
  (a) => !a.coverImageUrl && !a.coverWikiTitle && !existing[a.slug],
);
console.log(`${targets.length} lieux sans photo`);

/** Fichier Commons retenu pour chaque lieu, et d'où il vient. */
const chosen = new Map<string, { file: string; via: string }>();
const choose = (slug: string, file: string, via: string) => {
  const title = file.startsWith("File:") ? file : `File:${file}`;
  if (!chosen.has(slug) && isPhotoFile(title))
    chosen.set(slug, { file: title, via });
};

// 1. Étiquettes OpenStreetMap.
const OVERPASS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
async function overpass(
  query: string,
): Promise<{ type: string; id: number; tags?: Record<string, string> }[]> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const endpoint = OVERPASS[attempt % OVERPASS.length];
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ data: query }),
    }).catch(() => null);
    if (res?.ok) return ((await res.json()) as { elements: never[] }).elements;
    await sleep(5000 * (attempt + 1));
  }
  // Sans Overpass, on poursuit avec Wikipédia plutôt que de tout perdre.
  console.warn("Overpass injoignable : lot ignoré");
  return [];
}

const osmTargets = targets.filter((a) => a.osm?.id);
const bySlugOsm = new Map(osmTargets.map((a) => [a.osm!.id, a.slug]));
const wikidataOf = new Map<string, string>();
for (let i = 0; i < osmTargets.length; i += 150) {
  const ids = {
    node: [] as string[],
    way: [] as string[],
    relation: [] as string[],
  };
  for (const a of osmTargets.slice(i, i + 150)) {
    const [type, id] = a.osm!.id.split("/");
    ids[type as keyof typeof ids]?.push(id);
  }
  const parts = Object.entries(ids)
    .filter(([, v]) => v.length)
    .map(([t, v]) => `${t}(id:${v.join(",")});`)
    .join("");
  const elements = await overpass(
    `[out:json][timeout:180];(${parts});out tags;`,
  );
  for (const el of elements) {
    const slug = bySlugOsm.get(`${el.type}/${el.id}`);
    if (!slug || !el.tags) continue;
    const commons = el.tags.wikimedia_commons;
    if (commons?.startsWith("File:")) choose(slug, commons, "osm-commons");
    if (el.tags.wikidata) wikidataOf.set(slug, el.tags.wikidata);
  }
  await sleep(2000);
}
console.log(
  `OSM : ${chosen.size} fichiers, ${wikidataOf.size} éléments Wikidata`,
);

// 2. Image principale Wikidata (P18).
const qids = [...new Set([...wikidataOf.values()])];
const p18 = new Map<string, string>();
for (let i = 0; i < qids.length; i += 50) {
  const json = await mediawiki<{
    entities?: Record<
      string,
      { claims?: { P18?: { mainsnak?: { datavalue?: { value?: string } } }[] } }
    >;
  }>("www.wikidata.org", {
    action: "wbgetentities",
    props: "claims",
    ids: qids.slice(i, i + 50).join("|"),
  });
  for (const [qid, e] of Object.entries(json.entities ?? {})) {
    const file = e.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    if (file) p18.set(qid, file);
  }
  await sleep(300);
}
for (const [slug, qid] of wikidataOf) {
  const file = p18.get(qid);
  if (file) choose(slug, file, "wikidata");
}
console.log(`Wikidata : ${chosen.size} fichiers au total`);

// 3. Articles Wikipédia voisins qui portent le nom du lieu.
let done = 0;
for (const a of targets) {
  if (chosen.has(a.slug)) continue;
  for (const host of ["en.wikipedia.org", "zh.wikipedia.org"]) {
    const json = await mediawiki<{
      query?: { geosearch?: { title: string; dist: number }[] };
    }>(host, {
      action: "query",
      list: "geosearch",
      gscoord: `${a.coordinates.lat}|${a.coordinates.lng}`,
      gsradius: String(Math.max(150, searchRadius(a.category))),
      gslimit: "20",
    });
    const hit = (json.query?.geosearch ?? [])
      .map((g) => ({
        ...g,
        strength: matchStrength(
          `${g.title}.jpg`,
          { en: a.title.en, zh: a.title.zh },
          cityWords.get(a.citySlug) ?? [],
        ),
      }))
      .filter((g) => g.strength > 0)
      .sort((x, y) => y.strength - x.strength || x.dist - y.dist)[0];
    if (hit) {
      const page = await mediawiki<{
        query?: { pages?: { pageimage?: string }[] };
      }>(host, {
        action: "query",
        prop: "pageimages",
        piprop: "name",
        titles: hit.title,
      });
      const file = page.query?.pages?.[0]?.pageimage;
      if (file) {
        choose(a.slug, file, host);
        break;
      }
    }
    await sleep(120);
  }
  done += 1;
  if (done % 200 === 0)
    console.log(`Wikipédia : ${done} lieux vus, ${chosen.size} fichiers`);
}

// 4. Licence, taille et auteur ; on ne garde que Commons, licence libre.
const info = await commonsFileInfo([...chosen.values()].map((c) => c.file));
const result: Record<
  string,
  { url: string; page: string; license: string; artist: string; via: string }
> = {};
for (const [slug, c] of [...chosen].sort(([a], [b]) => a.localeCompare(b))) {
  const f = info.get(c.file);
  if (!f || f.width < 480 || f.height < 320 || !isFreeLicense(f.license))
    continue;
  result[slug] = {
    url: f.url,
    page: f.page,
    license: f.license,
    artist: f.artist,
    via: c.via,
  };
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
console.log(`${Object.keys(result).length} photos écrites dans ${out}`);
