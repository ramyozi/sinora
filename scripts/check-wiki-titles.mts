// Vérifie que chaque titre Wikipédia des données mène à une vraie page avec
// une image libre : une faute de frappe ou une page d'homonymie laisse la
// carte sans photo, sans aucune erreur visible.
// Usage : pnpm data:wiki  (appelle Wikipédia, à lancer en CI)
import { getAllCities } from "../src/data/cities/index";
import { getAllEvents } from "../src/data/events/index";
import { getAllActivities } from "../src/data/activities/index";

const uses = new Map<string, string[]>();
function add(title: string | undefined, where: string) {
  if (!title) return;
  uses.set(title, [...(uses.get(title) ?? []), where]);
}
for (const c of getAllCities()) {
  add(c.wikiTitle, `ville ${c.slug}`);
  for (const p of c.pointsOfInterest ?? [])
    add(p.wikiTitle, `lieu ${c.slug}/${p.slug}`);
}
for (const e of getAllEvents()) {
  add(e.wikiTitle, `événement ${e.slug}`);
  for (const g of e.galleryWikiTitles ?? []) add(g, `galerie ${e.slug}`);
}
for (const a of getAllActivities()) {
  if (!a.coverImageUrl) add(a.coverWikiTitle, `activité ${a.slug}`);
  for (const g of a.galleryWikiTitles ?? []) add(g, `galerie ${a.slug}`);
}

interface Page {
  title: string;
  missing?: boolean;
  invalid?: boolean;
  pageimage?: string;
  pageprops?: { disambiguation?: string };
}

const titles = [...uses.keys()].sort();
const missing: string[] = [];
const disambiguation: string[] = [];
const noImage: string[] = [];

for (let i = 0; i < titles.length; i += 50) {
  const chunk = titles.slice(i, i + 50);
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages|pageprops",
    ppprop: "disambiguation",
    piprop: "name",
    titles: chunk.join("|"),
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    headers: {
      "User-Agent": "Sinora/1.2 (+https://github.com/ramyozi/sinora)",
    },
  });
  if (!res.ok) throw new Error(`Wikipédia a répondu ${res.status}`);
  const data = (await res.json()) as {
    query: {
      normalized?: { from: string; to: string }[];
      redirects?: { from: string; to: string }[];
      pages: Page[];
    };
  };
  const rename = new Map(
    (data.query.normalized ?? []).map((n) => [n.from, n.to]),
  );
  const redirect = new Map(
    (data.query.redirects ?? []).map((r) => [r.from, r.to]),
  );
  const pages = new Map(data.query.pages.map((p) => [p.title, p]));
  for (const title of chunk) {
    let resolved = rename.get(title) ?? title;
    for (let k = 0; k < 3 && redirect.has(resolved); k++)
      resolved = redirect.get(resolved)!;
    const page = pages.get(resolved);
    if (!page || page.missing || page.invalid) missing.push(title);
    else if (page.pageprops?.disambiguation !== undefined)
      disambiguation.push(title);
    else if (!page.pageimage) noImage.push(title);
  }
}

const show = (label: string, list: string[]) => {
  if (list.length === 0) return;
  console.log(`\n${label} (${list.length}) :`);
  for (const t of list) console.log(`  - ${t}  [${uses.get(t)!.join(", ")}]`);
};
console.log(`${titles.length} titres vérifiés.`);
show("Pages introuvables", missing);
show("Pages d'homonymie", disambiguation);
show("Pages sans image libre (repli sur une autre image)", noImage);
if (missing.length + disambiguation.length > 0) process.exit(1);
