// Applique tidySummary aux activités déjà générées, sans relancer le
// pipeline (qui interroge Wikipedia et Overpass).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tidySummary } from "../src/services/activities/pipeline/polish";

const dir = "src/data/activities/generated";
let total = 0;
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const path = join(dir, file);
  const activities = JSON.parse(readFileSync(path, "utf8"));
  let changed = 0;
  const next = activities.map((a: Parameters<typeof tidySummary>[0]) => {
    const tidy = tidySummary(a);
    if (tidy !== a) changed++;
    return tidy;
  });
  if (changed) writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`${file} : ${changed} résumé(s) repris`);
  total += changed;
}
console.log(`${total} au total`);
