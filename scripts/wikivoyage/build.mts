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
  extractListings,
  type Listing,
} from "../../src/services/activities/voyage/parse";
import { buildCityVoyage } from "../../src/services/activities/voyage/build";

// ============================================================================
// Transformation des pages Wikivoyage en données d'activités
// ----------------------------------------------------------------------------
// Lit le wikitext récupéré par fetch.mts (artefact de l'action « Pages
// Wikivoyage ») et écrit src/data/activities/voyage/<ville>.json : fiches qui
// enrichissent une activité existante, et nouvelles activités.
//
// Usage : tsx scripts/wikivoyage/build.mts <dossier de l'artefact>
// ============================================================================

const OUT = join(process.cwd(), "src", "data", "activities", "voyage");

function main(): void {
  const dump = process.argv[2];
  if (!dump) throw new Error("dossier de l'artefact manquant");
  const imagesFile = join(dump, "images.json");
  const images = existsSync(imagesFile)
    ? (JSON.parse(readFileSync(imagesFile, "utf8")) as Record<string, string>)
    : {};
  const labelsFile = join(dump, "labels.json");
  const zhLabels = existsSync(labelsFile)
    ? (JSON.parse(readFileSync(labelsFile, "utf8")) as Record<string, string>)
    : {};
  const existing = getAllActivities().filter((a) => !a.slug.startsWith("wv-"));
  for (const f of readdirSync(OUT))
    if (f.endsWith(".json")) rmSync(join(OUT, f));

  const written: string[] = [];
  let enriched = 0;
  let added = 0;
  for (const city of getAllCities()) {
    const file = join(dump, "en", `${city.slug}.json`);
    if (!existsSync(file)) continue;
    const pages = JSON.parse(readFileSync(file, "utf8")) as {
      title: string;
      wikitext: string;
    }[];
    const listings: Listing[] = pages.flatMap((p) =>
      extractListings(p.wikitext, p.title),
    );
    const data = buildCityVoyage(
      { slug: city.slug, name: city.name, coordinates: city.coordinates },
      listings,
      existing.filter((a) => a.citySlug === city.slug),
      images,
      zhLabels,
    );
    const count = Object.keys(data.enrich).length + data.added.length;
    if (count === 0) continue;
    writeFileSync(
      join(OUT, `${city.slug}.json`),
      `${JSON.stringify(data, null, 2)}\n`,
    );
    written.push(city.slug);
    enriched += Object.keys(data.enrich).length;
    added += data.added.length;
    console.log(
      `${city.slug} : ${listings.length} fiches, ${Object.keys(data.enrich).length} enrichies, ${data.added.length} ajoutées`,
    );
  }

  const imports = written
    .map((s, i) => `import city${i} from "./${s}.json";`)
    .join("\n");
  const entries = written
    .map((s, i) => `  "${s}": city${i} as VoyageCityData,`)
    .join("\n");
  writeFileSync(
    join(OUT, "index.ts"),
    `import type { VoyageCityData } from "../../../services/activities/voyage/build";

// ============================================================================
// Fiches Wikivoyage par ville (CC BY-SA 4.0).
// ----------------------------------------------------------------------------
// FICHIER AUTO-GENERE par scripts/wikivoyage/build.mts. Ne pas editer a la main.
// ============================================================================

${imports}

export const voyageByCity: Record<string, VoyageCityData> = {
${entries}
};
`,
  );
  console.log(`Total : ${enriched} activités enrichies, ${added} ajoutées.`);
}

main();
