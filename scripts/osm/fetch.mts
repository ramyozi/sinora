import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAllCities } from "../../src/data/cities";
import { leisureQuery } from "../../src/services/activities/osm/leisure";

// ============================================================================
// Adresses de quartier depuis OpenStreetMap
// ----------------------------------------------------------------------------
// Restaurants, cafés, maisons de thé, bars, aires de restauration et marchés
// nommés autour du centre de chaque ville, via l'API Overpass. Les éléments
// bruts (tags et position) sont écrits dans <sortie>/<ville>.json, à
// transformer ensuite par build.mts.
//
// Usage : tsx scripts/osm/fetch.mts [--loisirs] <dossier de sortie> [slug ...]
// Avec --loisirs : karting, parcs aquatiques, luges, tyroliennes, salles
// d'évasion, parcs d'attractions et ski, dans un rayon plus large.
// Overpass limite les appels par adresse IP : à lancer dans l'action GitHub.
// Données © les contributeurs d'OpenStreetMap, licence ODbL.
// ============================================================================

const UA = "Sinora/1.0 (https://sinora.ramzibenmansour.com)";
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
/** Rayon autour du centre-ville, en mètres. */
const RADIUS = 9000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function query(lat: number, lng: number): string {
  const around = `(around:${RADIUS},${lat},${lng})`;
  return `[out:json][timeout:120];
(
  nwr["amenity"~"^(restaurant|cafe|bar|pub|food_court|ice_cream|marketplace)$"]["name"]${around};
  nwr["shop"="tea"]["name"]${around};
  nwr["craft"="brewery"]["name"]${around};
);
out tags center;`;
}

async function overpass(body: string): Promise<unknown[]> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const endpoint = ENDPOINTS[attempt % ENDPOINTS.length]!;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "User-Agent": UA,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ data: body }),
      });
      if (res.ok) {
        const json = (await res.json()) as { elements?: unknown[] };
        return json.elements ?? [];
      }
    } catch {
      // Point d'accès indisponible : on passe au suivant.
    }
    await sleep(5000 * (attempt + 1));
  }
  throw new Error("Overpass indisponible");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const leisure = args[0] === "--loisirs";
  const [outDir, ...requested] = leisure ? args.slice(1) : args;
  const build = leisure ? leisureQuery : query;
  if (!outDir) throw new Error("dossier de sortie manquant");
  mkdirSync(outDir, { recursive: true });
  const cities = getAllCities().filter(
    (c) => requested.length === 0 || requested.includes(c.slug),
  );
  for (const city of cities) {
    try {
      const elements = await overpass(
        build(city.coordinates.lat, city.coordinates.lng),
      );
      writeFileSync(
        join(outDir, `${city.slug}.json`),
        JSON.stringify(elements),
      );
      console.log(`${city.slug} : ${elements.length} élément(s)`);
    } catch (e) {
      console.warn(`${city.slug} : ${(e as Error).message}`);
    }
    await sleep(3000);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
