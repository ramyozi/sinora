import { writeFileSync } from "node:fs";
import { getAllCities } from "../../src/data/cities/index";
import { events } from "../../src/data/events/index";
import { isPhotoUrl } from "../../src/lib/wikimedia";
import { commonsFileInfo, isFreeLicense, mediawiki, sleep } from "./commons";

// ============================================================================
// Photos Wikimedia Commons pour les événements sans image propre
// ----------------------------------------------------------------------------
// Pour chaque événement qui prend la photo de sa ville (pas d'imageUrl et
// wikiImage à false), cherche des fichiers Commons avec, dans l'ordre : le
// titre anglais, le titre chinois, le lieu avec la ville, puis le type
// d'événement avec la ville. Garde jusqu'à quatre photos libres d'au moins
// 800 px de large, à relire sur la planche contact avant intégration.
//
// Sortie : { slug: [{ title, url, page, license, artist, thumb, query }] }
// Lecture seule : le script ne modifie aucune donnée, on peut le relancer.
//
// Usage : tsx scripts/photos/event-photos.mts <sortie.json> [slug ...]
// ============================================================================

interface SearchResponse {
  query?: { search?: { title: string }[] };
}

const out = process.argv[2];
if (!out) throw new Error("Usage : event-photos.mts <sortie.json> [slug ...]");
const only = new Set(process.argv.slice(3));

const cityName = new Map(getAllCities().map((c) => [c.slug, c.name]));
const targets = events.filter(
  (e) =>
    !e.edition &&
    !e.imageUrl &&
    e.wikiImage === false &&
    (only.size === 0 || only.has(e.slug)),
);
console.log(`${targets.length} événements sans photo propre`);

async function search(q: string): Promise<string[]> {
  const json = await mediawiki<SearchResponse>("commons.wikimedia.org", {
    action: "query",
    list: "search",
    srnamespace: "6",
    srlimit: "10",
    srsearch: q,
  });
  await sleep(200);
  return (json.query?.search ?? [])
    .map((s) => s.title)
    .filter((t) => /\.(jpe?g|png|webp|tiff?)$/i.test(t) && isPhotoUrl(t));
}

const found = new Map<string, { title: string; query: string }[]>();
for (const e of targets) {
  const city = cityName.get(e.citySlug);
  const queries = [
    e.title.en,
    e.title.zh,
    e.venue?.en && city ? `${e.venue.en} ${city.en}` : "",
    city ? `${e.category.replace(/-/g, " ")} ${city.en}` : "",
  ].filter(Boolean);
  const picks: { title: string; query: string }[] = [];
  for (const q of queries) {
    for (const title of await search(q)) {
      if (!picks.some((p) => p.title === title))
        picks.push({ title, query: q });
    }
    if (picks.length >= 8) break;
  }
  found.set(e.slug, picks);
}

const info = await commonsFileInfo(
  [...found.values()].flat().map((p) => p.title),
  360,
);

const result: Record<string, object[]> = {};
for (const [slug, picks] of [...found].sort(([a], [b]) => a.localeCompare(b))) {
  result[slug] = picks
    .map((p) => ({ ...p, ...info.get(p.title) }))
    .filter(
      (p) =>
        "url" in p &&
        p.width! >= 800 &&
        isFreeLicense(p.license!) &&
        isPhotoUrl(p.url!),
    )
    .slice(0, 4);
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
const withPhoto = Object.values(result).filter((r) => r.length > 0).length;
console.log(
  `${withPhoto}/${targets.length} événements avec au moins une photo`,
);

// Planches de relecture : lots de six événements, une ligne de quatre
// cases par événement (cases vides comprises) pour lire « ligne = événement ».
const sheets: Record<string, { thumb: string; slug: string; n: number }[]> = {};
const slugs = Object.keys(result).filter((s) => result[s].length > 0);
for (let i = 0; i < slugs.length; i += 6) {
  const key = `lot-${String(i / 6 + 1).padStart(2, "0")}`;
  sheets[key] = slugs.slice(i, i + 6).flatMap((slug) =>
    [0, 1, 2, 3, 4, 5].map((n) => {
      const p = result[slug][n] as { thumb?: string } | undefined;
      return { thumb: n < 4 ? (p?.thumb ?? "") : "", slug, n };
    }),
  );
}
writeFileSync(
  out.replace(/\.json$/, "-sheets.json"),
  `${JSON.stringify(sheets, null, 2)}\n`,
);
