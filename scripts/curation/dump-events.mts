// Exporte les événements (titre anglais, ville, lieu, catégorie, visuel
// actuel) pour la recherche de photos candidates sur Wikimedia Commons.
import fs from "node:fs";
import { getAllEvents } from "../../src/data/events/index";
import { getAllCities } from "../../src/data/cities/index";

const cities = new Map(getAllCities().map((c) => [c.slug, c]));
const out = getAllEvents().map((e) => ({
  slug: e.slug,
  title: e.title.en,
  city: cities.get(e.citySlug)?.name.en ?? e.citySlug,
  venue: e.venue?.en ?? null,
  category: e.category,
  wikiTitle: e.wikiTitle ?? null,
  imageUrl: e.imageUrl ?? null,
}));
fs.writeFileSync(
  process.argv[2] ?? "events.json",
  JSON.stringify(out, null, 1),
);
console.log(`${out.length} événements exportés.`);
