// Vérifie que chaque titre Wikipédia des données mène à une vraie page avec
// une image libre : une faute de frappe ou une page d'homonymie laisse la
// carte sans photo, sans aucune erreur visible.
// Usage : pnpm data:wiki  (appelle Wikipédia, à lancer en CI)
import { getAllCities } from "../src/data/cities/index";
import { getAllEvents } from "../src/data/events/index";
import {
  curatedActivities,
  getAllActivities,
} from "../src/data/activities/index";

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
for (const e of getAllEvents({ editions: true })) {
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

// Photos choisies à la main : le fichier Commons doit toujours exister.
const files = new Map<string, string>();
const chosen = [
  ...getAllEvents({ editions: true }).map((e) => [e.imageUrl, e.slug] as const),
  ...curatedActivities.map((a) => [a.coverImageUrl, a.slug] as const),
];
for (const [url, slug] of chosen) {
  const m = url?.match(/Special:FilePath\/([^?#]+)/);
  if (m)
    files.set(`File:${decodeURIComponent(m[1]!).replace(/_/g, " ")}`, slug);
}
const missingFiles: string[] = [];
const fileTitles = [...files.keys()];
for (let i = 0; i < fileTitles.length; i += 50) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    titles: fileTitles.slice(i, i + 50).join("|"),
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: {
      "User-Agent": "Sinora/1.4 (+https://github.com/ramyozi/sinora)",
    },
  });
  if (!res.ok) throw new Error(`Commons a répondu ${res.status}`);
  const data = (await res.json()) as {
    query: { normalized?: { from: string; to: string }[]; pages: Page[] };
  };
  const back = new Map(
    (data.query.normalized ?? []).map((n) => [n.to, n.from]),
  );
  for (const page of data.query.pages) {
    if (page.missing) missingFiles.push(back.get(page.title) ?? page.title);
  }
}
for (const f of missingFiles) uses.set(f, [`photo ${files.get(f)}`]);

const show = (label: string, list: string[]) => {
  if (list.length === 0) return;
  console.log(`\n${label} (${list.length}) :`);
  for (const t of list) console.log(`  - ${t}  [${uses.get(t)!.join(", ")}]`);
};
console.log(`${titles.length} titres et ${files.size} photos vérifiés.`);
show("Pages introuvables", missing);
show("Photos Commons introuvables", missingFiles);
show("Pages d'homonymie", disambiguation);
show("Pages sans image libre (repli sur une autre image)", noImage);
if (missing.length + disambiguation.length + missingFiles.length > 0)
  process.exit(1);
