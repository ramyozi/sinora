import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAllCities } from "../../src/data/cities";
import { extractListings } from "../../src/services/activities/voyage/parse";

// ============================================================================
// Récupération des pages Wikivoyage
// ----------------------------------------------------------------------------
// Pour chaque ville : article Wikipedia anglais -> élément Wikidata -> pages
// Wikivoyage fr et en (liens interwiki), puis leurs sous-pages de quartier
// (« Beijing/Dongcheng »). Le wikitext brut est écrit dans
// <sortie>/<langue>/<ville>.json, à transformer ensuite par build.mts.
//
// Usage : tsx scripts/wikivoyage/fetch.mts <dossier de sortie> [slug ...]
// Les API Wikimedia limitent les appels par adresse IP : à lancer dans
// l'action GitHub plutôt qu'en local.
// ============================================================================

const UA = "Sinora/1.0 (https://sinora.ramzibenmansour.com)";
const LANGS = ["fr", "en"] as const;
type Lang = (typeof LANGS)[number];

// Villes dont l'élément Wikidata ne porte pas le lien vers Wikivoyage.
// Ou dont le lien mène à la région plutôt qu'à la ville elle-même.
const OVERRIDES: Record<string, Partial<Record<Lang, string>>> = {
  "hong-kong": { en: "Hong Kong", fr: "Hong Kong" },
  chongqing: { en: "Chongqing" },
  lhassa: { en: "Lhasa" },
  zhangjiajie: { en: "Zhangjiajie" },
};

// Articles anglais à lire en plus de celui de la ville : quartiers rédigés
// comme des articles à part (Macao) ou bourgs qui servent de base pour la
// visite (Huangshan, Zhangjiajie). Les titres absents sont ignorés ; les
// lieux trop éloignés de la ville sont écartés ensuite par build.mts.
const EXTRA_PAGES: Record<string, string[]> = {
  macao: ["Macau Peninsula", "Taipa", "Cotai", "Coloane"],
  huangshan: ["Huangshan (mountain)", "Tangkou", "Hongcun", "Xidi", "Tunxi"],
  zhangjiajie: ["Wulingyuan", "Zhangjiajie National Forest Park"],
  jiuzhaigou: ["Jiuzhaigou"],
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(
  host: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const url = new URL(`https://${host}/w/api.php`);
  for (const [k, v] of Object.entries({
    format: "json",
    formatversion: "2",
    maxlag: "5",
    ...params,
  }))
    url.searchParams.set(k, v);
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const json = (await res.json()) as Record<string, unknown>;
      const error = json.error as { code?: string } | undefined;
      if (error?.code !== "maxlag") {
        await sleep(250);
        return json;
      }
    }
    await sleep(2000 * 2 ** attempt);
  }
  throw new Error(`échec ${url}`);
}

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size)
    out.push(items.slice(i, i + size));
  return out;
}

interface Page {
  title: string;
  wikitext: string;
}

async function wikidataIds(titles: string[]): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  for (const batch of chunks(titles, 50)) {
    const json = await api("en.wikipedia.org", {
      action: "query",
      prop: "pageprops",
      ppprop: "wikibase_item",
      redirects: "1",
      titles: batch.join("|"),
    });
    const query = json.query as {
      pages?: { title: string; pageprops?: { wikibase_item?: string } }[];
      redirects?: { from: string; to: string }[];
      normalized?: { from: string; to: string }[];
    };
    const back = new Map<string, string>();
    for (const t of batch) back.set(t, t);
    for (const n of query.normalized ?? []) back.set(n.to, back.get(n.from)!);
    for (const r of query.redirects ?? []) back.set(r.to, back.get(r.from)!);
    for (const p of query.pages ?? []) {
      const id = p.pageprops?.wikibase_item;
      const original = back.get(p.title);
      if (id && original) ids.set(original, id);
    }
  }
  return ids;
}

async function voyageTitles(
  ids: string[],
): Promise<Map<string, Partial<Record<Lang, string>>>> {
  const out = new Map<string, Partial<Record<Lang, string>>>();
  for (const batch of chunks(ids, 50)) {
    const json = await api("www.wikidata.org", {
      action: "wbgetentities",
      props: "sitelinks",
      sitefilter: LANGS.map((l) => `${l}wikivoyage`).join("|"),
      ids: batch.join("|"),
    });
    const entities = json.entities as Record<
      string,
      { sitelinks?: Record<string, { title: string }> }
    >;
    for (const [id, e] of Object.entries(entities)) {
      const titles: Partial<Record<Lang, string>> = {};
      for (const l of LANGS) {
        const t = e.sitelinks?.[`${l}wikivoyage`]?.title;
        if (t) titles[l] = t;
      }
      out.set(id, titles);
    }
  }
  return out;
}

async function subpages(lang: Lang, title: string): Promise<string[]> {
  const json = await api(`${lang}.wikivoyage.org`, {
    action: "query",
    list: "allpages",
    apnamespace: "0",
    apfilterredir: "nonredirects",
    aplimit: "100",
    apprefix: `${title}/`,
  });
  const pages = (json.query as { allpages?: { title: string }[] }).allpages;
  return (pages ?? []).map((p) => p.title);
}

async function contents(lang: Lang, titles: string[]): Promise<Page[]> {
  const pages: Page[] = [];
  for (const batch of chunks(titles, 20)) {
    const json = await api(`${lang}.wikivoyage.org`, {
      action: "query",
      prop: "revisions",
      rvprop: "content",
      rvslots: "main",
      redirects: "1",
      titles: batch.join("|"),
    });
    const list = (
      json.query as {
        pages?: {
          title: string;
          revisions?: { slots: { main: { content: string } } }[];
        }[];
      }
    ).pages;
    for (const p of list ?? []) {
      const wikitext = p.revisions?.[0]?.slots.main.content;
      if (wikitext) pages.push({ title: p.title, wikitext });
    }
  }
  return pages;
}

/** Nom chinois (simplifié de préférence) des éléments Wikidata. */
async function zhLabels(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const batch of chunks(ids, 50)) {
    const json = await api("www.wikidata.org", {
      action: "wbgetentities",
      props: "labels",
      languages: "zh-hans|zh-cn|zh",
      ids: batch.join("|"),
    });
    const entities = json.entities as Record<
      string,
      { labels?: Record<string, { value: string }> }
    >;
    for (const [id, e] of Object.entries(entities)) {
      const label =
        e.labels?.["zh-hans"] ?? e.labels?.["zh-cn"] ?? e.labels?.zh;
      if (label && /[\u3400-\u9fff]/.test(label.value)) out[id] = label.value;
    }
  }
  console.log(
    `Noms chinois Wikidata : ${Object.keys(out).length} / ${ids.length}`,
  );
  return out;
}

/** Photo principale (P18) des éléments Wikidata : Qid -> fichier Commons. */
async function photos(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const batch of chunks(ids, 150)) {
    const query = `SELECT ?item ?img WHERE { VALUES ?item { ${batch
      .map((id) => `wd:${id}`)
      .join(" ")} } ?item wdt:P18 ?img }`;
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) {
        const json = (await res.json()) as {
          results: {
            bindings: { item: { value: string }; img: { value: string } }[];
          };
        };
        for (const b of json.results.bindings) {
          const id = b.item.value.split("/").pop()!;
          if (!out[id])
            out[id] = decodeURIComponent(b.img.value.split("/").pop()!).replace(
              /_/g,
              " ",
            );
        }
        break;
      }
      await sleep(3000 * 2 ** attempt);
    }
    await sleep(1000);
  }
  console.log(`Photos Wikidata : ${Object.keys(out).length} / ${ids.length}`);
  return out;
}

async function main(): Promise<void> {
  const [outDir, ...requested] = process.argv.slice(2);
  if (!outDir) throw new Error("dossier de sortie manquant");
  const cities = getAllCities().filter(
    (c) => requested.length === 0 || requested.includes(c.slug),
  );
  const ids = await wikidataIds(cities.map((c) => c.wikiTitle));
  const titles = await voyageTitles([...new Set(ids.values())]);
  const index: Record<string, Partial<Record<Lang, string>>> = {};
  const wanted = new Set<string>();
  const ids2 = new Set<string>();

  for (const city of cities) {
    const id = ids.get(city.wikiTitle);
    const found = {
      ...((id && titles.get(id)) || {}),
      ...OVERRIDES[city.slug],
    };
    index[city.slug] = found;
    for (const lang of LANGS) {
      const title = found[lang];
      if (!title) continue;
      try {
        const roots = [
          title,
          ...(lang === "en" ? (EXTRA_PAGES[city.slug] ?? []) : []),
        ];
        const all: string[] = [];
        for (const root of roots)
          all.push(root, ...(await subpages(lang, root)));
        const seen = new Set<string>();
        const pages = (await contents(lang, [...new Set(all)])).filter(
          (p) => !seen.has(p.title) && seen.add(p.title),
        );
        const absent = roots.filter(
          (r) =>
            !pages.some((p) => p.title === r || p.title.startsWith(`${r}/`)),
        );
        if (absent.length)
          console.log(
            `${lang} ${city.slug} : introuvable ${absent.join(", ")}`,
          );
        for (const p of pages)
          for (const l of extractListings(p.wikitext, p.title))
            if (l.wikidata) {
              ids2.add(l.wikidata);
              if (!l.image) wanted.add(l.wikidata);
            }
        mkdirSync(join(outDir, lang), { recursive: true });
        writeFileSync(
          join(outDir, lang, `${city.slug}.json`),
          JSON.stringify(pages),
        );
        console.log(`${lang} ${city.slug} : ${pages.length} page(s)`);
      } catch (e) {
        console.warn(`${lang} ${city.slug} : ${(e as Error).message}`);
      }
    }
  }
  writeFileSync(
    join(outDir, "images.json"),
    JSON.stringify(await photos([...wanted]), null, 2),
  );
  writeFileSync(
    join(outDir, "labels.json"),
    JSON.stringify(await zhLabels([...ids2]), null, 2),
  );
  writeFileSync(join(outDir, "index.json"), JSON.stringify(index, null, 2));
  const missing = Object.entries(index)
    .filter(([, t]) => !t.fr && !t.en)
    .map(([s]) => s);
  if (missing.length)
    console.log(`Sans page Wikivoyage : ${missing.join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
