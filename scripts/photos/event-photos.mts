import { readFileSync, writeFileSync } from "node:fs";
import { getAllCities } from "../../src/data/cities/index";
import { events } from "../../src/data/events/index";
import { isPhotoUrl } from "../../src/lib/wikimedia";
import { commonsFileInfo, isFreeLicense, mediawiki, sleep } from "./commons";
import { commonsTitle, openverseSearch, openverseStats } from "./openverse";

// ============================================================================
// Photos Wikimedia Commons pour les événements sans image propre
// ----------------------------------------------------------------------------
// Pour chaque événement qui prend la photo de sa ville (pas d'imageUrl et
// wikiImage à false), cherche des fichiers Commons avec, dans l'ordre : le
// titre anglais, le titre chinois, le lieu avec la ville (en anglais puis en
// chinois), le lieu seul, puis la ville et le titre chinois. Garde jusqu'à
// six photos libres d'au moins
// 800 px de large, à relire sur la planche contact avant intégration.
// Openverse complète ensuite avec le titre anglais et le lieu : il retrouve
// des fichiers Commons que la recherche de Commons rate. Seuls ces fichiers
// Commons sont gardés, les pages d'événement créditant une page Commons.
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
// Événements dont la photo actuelle (Wikipédia, jeu de données ou ville)
// montre le lieu sans le sujet, ou à la mauvaise saison : on les cherche
// aussi, avec des requêtes qui décrivent le sujet (neige, fleurs, coureurs...).
const subjects = JSON.parse(
  readFileSync("scripts/photos/event-photo-subjects.json", "utf8"),
) as Record<string, string[]>;
const own = new Set(
  Object.keys(
    JSON.parse(readFileSync("src/data/events/photos.json", "utf8")) as object,
  ),
);
const targets = events.filter(
  (e) =>
    !e.edition &&
    !own.has(e.slug) &&
    ((!e.imageUrl && e.wikiImage === false) || e.slug in subjects) &&
    (only.size === 0 || only.has(e.slug)),
);
console.log(
  `${targets.length} événements à chercher, dont ${targets.filter((e) => e.slug in subjects).length} avec un sujet décrit`,
);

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
  const hints = subjects[e.slug] ?? [];
  const queries = [
    ...hints,
    e.title.en,
    e.title.zh,
    e.venue?.en && city ? `${e.venue.en} ${city.en}` : "",
    e.venue?.zh && city ? `${e.venue.zh} ${city.zh}` : "",
    e.venue?.zh ?? "",
    e.title.zh && city ? `${city.zh} ${e.title.zh}` : "",
  ].filter(Boolean);
  const picks: { title: string; query: string }[] = [];
  for (const q of queries) {
    for (const title of await search(q)) {
      if (!picks.some((p) => p.title === title))
        picks.push({ title, query: q });
    }
    if (picks.length >= 12) break;
  }
  const openQueries = hints.length
    ? hints
    : [
        e.title.en,
        e.venue?.en && city ? `${e.venue.en} ${city.en}` : "",
      ].filter(Boolean);
  // En tête : la recherche Commons a déjà été relue lors des passes
  // précédentes, les trouvailles d'Openverse sont les nouveautés.
  const fresh: typeof picks = [];
  // Sans sujet décrit, le lieu n'est cherché que si le titre ne donne rien.
  for (const q of openQueries) {
    for (const f of (await openverseSearch(q, 1)).values()) {
      const title = commonsTitle(f.url);
      if (title && isPhotoUrl(title) && !fresh.some((p) => p.title === title))
        fresh.push({ title, query: `openverse: ${q}` });
    }
    if (fresh.length && !hints.length) break;
  }
  picks.splice(
    0,
    picks.length,
    ...fresh,
    ...picks.filter((p) => !fresh.some((f) => f.title === p.title)),
  );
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
    .slice(0, 6);
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
const ov = openverseStats();
console.log(
  `Openverse : ${ov.calls} appels, ${ov.cached} réponses du cache${ov.blocked ? ", limite atteinte" : ""}`,
);
const withPhoto = Object.values(result).filter((r) => r.length > 0).length;
console.log(
  `${withPhoto}/${targets.length} événements avec au moins une photo`,
);

// Planches de relecture : lots de six événements, une ligne de six
// cases par événement (cases vides comprises) pour lire « ligne = événement ».
const sheets: Record<string, { thumb: string; slug: string; n: number }[]> = {};
const slugs = Object.keys(result).filter((s) => result[s].length > 0);
for (let i = 0; i < slugs.length; i += 6) {
  const key = `lot-${String(i / 6 + 1).padStart(2, "0")}`;
  sheets[key] = slugs.slice(i, i + 6).flatMap((slug) =>
    [0, 1, 2, 3, 4, 5].map((n) => {
      const p = result[slug][n] as { thumb?: string } | undefined;
      return { thumb: p?.thumb ?? "", slug, n };
    }),
  );
}
writeFileSync(
  out.replace(/\.json$/, "-sheets.json"),
  `${JSON.stringify(sheets, null, 2)}\n`,
);

// Crédits manquants des photos déjà retenues (photos reprises d'un lieu du
// catalogue) : auteur et licence lus sur Commons, à reporter dans
// src/data/events/photos.json.
const kept = JSON.parse(
  readFileSync("src/data/events/photos.json", "utf8"),
) as Record<string, { page: string; license?: string }>;
// Les photos d'illustration (src/data/events/illustrations.json) aussi,
// sous la clé « illustration:<thème>:<rang> ».
const illustrations = JSON.parse(
  readFileSync("src/data/events/illustrations.json", "utf8"),
) as Record<string, { page: string; license?: string }[]>;
const missing = [
  ...Object.entries(kept),
  ...Object.entries(illustrations).flatMap(([theme, pool]) =>
    pool.map((p, i) => [`illustration:${theme}:${i}`, p] as const),
  ),
].filter(([, p]) => !p.license);
// Commons renvoie les titres avec des espaces, pas des soulignés.
const fileTitle = (page: string) =>
  decodeURIComponent(page.split("/wiki/")[1]).replace(/_/g, " ");
const missingInfo = await commonsFileInfo(
  missing.map(([, p]) => fileTitle(p.page)),
);
const credits: Record<string, { license: string; artist: string }> = {};
for (const [slug, p] of missing) {
  const f = missingInfo.get(fileTitle(p.page));
  if (f) credits[slug] = { license: f.license, artist: f.artist };
}
writeFileSync(
  out.replace(/\.json$/, "-credits.json"),
  `${JSON.stringify(credits, null, 2)}\n`,
);
console.log(`${Object.keys(credits).length}/${missing.length} crédits trouvés`);
