import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAllCities } from "../src/data/cities";
import { curatedActivities } from "../src/data/activities";
import { generateCityActivities } from "../src/services/activities";
import { gateCityActivities } from "../src/services/activities/pipeline/gate";
import type { Activity } from "../src/data/activities/types";

// ============================================================================
// Script de generation des activites
// ----------------------------------------------------------------------------
// Lance le pipeline (Overpass -> Wikidata -> Wikipedia -> normalisation ->
// filtrage -> enrichissement) pour une liste de villes, et ecrit le dataset
// genere dans src/data/activities/generated/.
//
// Usage : pnpm generate:activities [citySlug ...] | --all
// Sans argument, traite les villes qui n'ont pas encore de fichier genere.
// --all regenere toutes les villes.
//
// Le dataset produit est committe : c'est lui qui sert de cache et de
// fallback offline a l'execution. Aucun appel reseau n'a lieu au runtime.
// ============================================================================

const GENERATED_DIR = join(
  process.cwd(),
  "src",
  "data",
  "activities",
  "generated",
);

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const allCities = getAllCities();
  const requested = args.filter((a) => !a.startsWith("--"));
  const citySlugs =
    requested.length > 0
      ? requested
      : allCities
          .map((c) => c.slug)
          .filter(
            (slug) =>
              args.includes("--all") ||
              !existsSync(join(GENERATED_DIR, `${slug}.json`)),
          );
  const written: string[] = [];

  for (const slug of citySlugs) {
    const city = allCities.find((c) => c.slug === slug);
    if (!city) {
      console.warn(`[skip] ville inconnue : ${slug}`);
      continue;
    }
    const curatedRefs = curatedActivities
      .filter((a) => a.citySlug === slug)
      .map((a) => ({
        name: a.title.en,
        lat: a.coordinates.lat,
        lng: a.coordinates.lng,
      }));

    try {
      const activities = await generateCityActivities({
        citySlug: slug,
        cityName: city.name,
        center: city.coordinates,
        curatedRefs,
        otherCenters: allCities
          .filter((c) => c.slug !== slug)
          .map((c) => c.coordinates),
        onProgress: (m) => console.log(`  ${m}`),
      });
      const file = join(GENERATED_DIR, `${slug}.json`);
      writeFileSync(file, `${JSON.stringify(activities, null, 2)}\n`, "utf8");
      written.push(slug);
      console.log(
        `[ok] ${slug} : ${activities.length} activites -> ${slug}.json`,
      );
    } catch (error) {
      console.error(`[fail] ${slug} :`, (error as Error).message);
    }
  }

  // Reecrit l'index a partir de tous les JSON presents (pas seulement ceux
  // de ce lancement), dans l'ordre des villes.
  const order = new Map(allCities.map((c, i) => [c.slug, i]));
  const present = readdirSync(GENERATED_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
  // Reprise des textes de tous les fichiers (sans appel reseau).
  for (const slug of present) {
    const city = allCities.find((c) => c.slug === slug);
    if (!city) continue;
    const file = join(GENERATED_DIR, `${slug}.json`);
    const list = JSON.parse(readFileSync(file, "utf8")) as Activity[];
    const repaired = gateCityActivities(list, city.name);
    writeFileSync(file, `${JSON.stringify(repaired, null, 2)}\n`, "utf8");
  }

  const imports = present
    .map((slug, i) => `import city${i} from "./${slug}.json";`)
    .join("\n");
  const spreads = present
    .map((_, i) => `  ...(city${i} as Activity[]),`)
    .join("\n");
  const indexContent = `import type { Activity } from "../types";

// ============================================================================
// Dataset d'activites GENERE par le pipeline (src/services/activities).
// ----------------------------------------------------------------------------
// FICHIER AUTO-GENERE par \`pnpm generate:activities\`. Ne pas editer a la main.
// ============================================================================
${imports ? `\n${imports}\n` : ""}
export const generatedActivities: Activity[] = [
${spreads}
];
`;
  writeFileSync(join(GENERATED_DIR, "index.ts"), indexContent, "utf8");
  console.log(
    `\nTermine. ${written.length} ville(s) generee(s) : ${written.join(", ") || "aucune"}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
