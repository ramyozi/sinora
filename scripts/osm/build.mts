import {
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { getAllCities } from "../../src/data/cities";
import { getAllActivities } from "../../src/data/activities";
import {
  buildCityOsm,
  type OsmElement,
} from "../../src/services/activities/osm/build";

// ============================================================================
// Transformation des éléments OpenStreetMap en adresses de quartier
// ----------------------------------------------------------------------------
// Lit les éléments récupérés par fetch.mts (artefact de l'action « Adresses
// OpenStreetMap ») et écrit src/data/activities/osm/<ville>.json.
// Données © les contributeurs d'OpenStreetMap, licence ODbL.
//
// Usage : tsx scripts/osm/build.mts <dossier de l'artefact>
// ============================================================================

const OUT = join(process.cwd(), "src", "data", "activities", "osm");

function main(): void {
  const dump = process.argv[2];
  if (!dump) throw new Error("dossier de l'artefact manquant");
  const existing = getAllActivities().filter((a) => !a.slug.startsWith("osm-"));
  for (const f of readdirSync(OUT))
    if (f.endsWith(".json")) rmSync(join(OUT, f));

  const written: string[] = [];
  let total = 0;
  for (const city of getAllCities()) {
    const file = join(dump, `${city.slug}.json`);
    if (!existsSync(file)) continue;
    const elements = JSON.parse(readFileSync(file, "utf8")) as OsmElement[];
    const data = buildCityOsm(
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

  const imports = written
    .map((s, i) => `import city${i} from "./${s}.json";`)
    .join("\n");
  const entries = written
    .map((s, i) => `  "${s}": city${i} as OsmCityData,`)
    .join("\n");
  writeFileSync(
    join(OUT, "index.ts"),
    `import type { OsmCityData } from "../../../services/activities/osm/build";

// ============================================================================
// Adresses de quartier par ville. Données © les contributeurs d'OpenStreetMap,
// licence ODbL (https://www.openstreetmap.org/copyright).
// ----------------------------------------------------------------------------
// FICHIER AUTO-GENERE par scripts/osm/build.mts. Ne pas editer a la main.
// ============================================================================

${imports}

export const osmByCity: Record<string, OsmCityData> = {
${entries}
};
`,
  );
  console.log(`Total : ${total} adresses de quartier.`);
}

main();
