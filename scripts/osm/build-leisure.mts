import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { getAllCities } from "../../src/data/cities";
import { distanceKm } from "../../src/services/activities/voyage/build";
import { getAllActivities } from "../../src/data/activities";
import type { OsmElement } from "../../src/services/activities/osm/build";
import { buildCityLeisure } from "../../src/services/activities/osm/leisure";

// ============================================================================
// Transformation des éléments OpenStreetMap en lieux de loisirs
// ----------------------------------------------------------------------------
// Lit les éléments récupérés par « fetch.mts --loisirs » et écrit
// src/data/activities/osm-loisirs/<ville>.json.
// Données © les contributeurs d'OpenStreetMap, licence ODbL.
//
// Usage : tsx scripts/osm/build-leisure.mts <dossier de l'artefact>
// ============================================================================

const OUT = join(process.cwd(), "src", "data", "activities", "osm-loisirs");

function main(): void {
  const dump = process.argv[2];
  if (!dump) throw new Error("dossier de l'artefact manquant");
  mkdirSync(OUT, { recursive: true });
  const existing = getAllActivities().filter(
    (a) => !a.slug.includes("-loisir-"),
  );
  for (const f of readdirSync(OUT))
    if (f.endsWith(".json")) rmSync(join(OUT, f));

  // Avec un rayon de 40 km, un même lieu remonte pour plusieurs villes
  // (Shenzhen et Hong Kong, Zhuhai et Macao...) : il va à la plus proche.
  const cities = getAllCities();
  const nearest = (el: OsmElement): string | undefined => {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (lat === undefined || lng === undefined) return undefined;
    let best: { slug: string; km: number } | undefined;
    for (const c of cities) {
      const km = distanceKm({ lat, lng }, c.coordinates);
      if (!best || km < best.km) best = { slug: c.slug, km };
    }
    return best?.slug;
  };

  const written: string[] = [];
  let total = 0;
  for (const city of cities) {
    const file = join(dump, `${city.slug}.json`);
    if (!existsSync(file)) continue;
    const elements = (
      JSON.parse(readFileSync(file, "utf8")) as OsmElement[]
    ).filter((el) => nearest(el) === city.slug);
    const data = buildCityLeisure(
      { slug: city.slug, name: city.name, coordinates: city.coordinates },
      elements,
      existing.filter((a) => a.citySlug === city.slug),
    );
    console.log(
      `${city.slug} : ${elements.length} éléments, ${data.added.length} gardés`,
    );
    if (data.added.length === 0) continue;
    writeFileSync(
      join(OUT, `${city.slug}.json`),
      `${JSON.stringify(data, null, 2)}\n`,
    );
    written.push(city.slug);
    total += data.added.length;
  }
  writeFileSync(join(OUT, "index.ts"), indexFile(written));
  console.log(`Total : ${total} lieux de loisirs.`);
}

export function indexFile(slugs: string[]): string {
  const imports = slugs
    .map((s, i) => `import city${i} from "./${s}.json";`)
    .join("\n");
  const entries = slugs
    .map((s, i) => `  "${s}": city${i} as OsmCityData,`)
    .join("\n");
  return `import type { OsmCityData } from "../../../services/activities/osm/build";

// ============================================================================
// Lieux de loisirs par ville. Données © les contributeurs d'OpenStreetMap,
// licence ODbL (https://www.openstreetmap.org/copyright).
// ----------------------------------------------------------------------------
// FICHIER AUTO-GENERE par scripts/osm/build-leisure.mts. Ne pas editer a la main.
// ============================================================================
${imports ? `\n${imports}\n` : ""}
export const osmLeisureByCity: Record<string, OsmCityData> = {
${entries}${entries ? "\n" : ""}};
`;
}

main();
