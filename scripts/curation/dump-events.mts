// Exporte les événements et les activités éditoriales (titre anglais,
// ville, lieu, catégorie, visuel actuel) pour la recherche de photos
// candidates sur Wikimedia Commons.
import fs from "node:fs";
import { getAllEvents } from "../../src/data/events/index";
import { getAllCities } from "../../src/data/cities/index";
import { curatedActivities } from "../../src/data/activities/index";
import { FESTIVALS } from "../../src/data/events/festivals";

const cities = new Map(getAllCities().map((c) => [c.slug, c]));
type Row = {
  slug: string;
  title: string;
  city: string;
  venue: string | null;
  category: string;
  wikiTitle: string | null;
  imageUrl: string | null;
};

const out: Row[] = getAllEvents().map((e) => ({
  slug: e.slug,
  title: e.title.en,
  city: cities.get(e.citySlug)?.name.en ?? e.citySlug,
  venue: e.venue?.en ?? null,
  category: e.category,
  wikiTitle: e.wikiTitle ?? null,
  imageUrl: e.imageUrl ?? null,
}));
for (const a of curatedActivities) {
  out.push({
    slug: a.slug,
    title: a.title.en,
    city: cities.get(a.citySlug)?.name.en ?? a.citySlug,
    venue: null,
    category: "activity",
    wikiTitle: a.coverWikiTitle ?? null,
    imageUrl: a.coverImageUrl ?? null,
  });
}
for (const f of FESTIVALS) {
  out.push({
    slug: f.key,
    title: f.title.en.replace(" in {city}", ""),
    city: "China",
    venue: null,
    category: "festival",
    wikiTitle: f.wikiTitle,
    imageUrl: null,
  });
}
fs.writeFileSync(
  process.argv[2] ?? "events.json",
  JSON.stringify(out, null, 1),
);
console.log(`${out.length} événements et activités exportés.`);
