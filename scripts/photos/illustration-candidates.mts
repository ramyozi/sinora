import { readFileSync, writeFileSync } from "node:fs";
import {
  commonsFileInfo,
  type FileInfo,
  isFreeLicense,
  mediawiki,
  sleep,
} from "./commons";
import { commonsTitle, openverseSearch } from "./openverse";

// ============================================================================
// Candidats pour les photos d'illustration
// ----------------------------------------------------------------------------
// Pour chaque famille de lieux (cuisine, café, maison de thé, temple...),
// liste les photos libres de quelques catégories Commons : grand format,
// paysage, licence libre. Le choix final se fait à l'œil, sur les planches
// produites par l'action, et va dans src/data/activities/illustrations.json.
//
// Usage : tsx scripts/photos/illustration-candidates.mts <sortie.json> [famille ...]
// ============================================================================

const SOURCES: Record<string, string[]> = {
  noodles: [
    "Lanzhou beef noodle soup",
    "Beef noodle soup",
    "Dandan noodles",
    "Biangbiang noodles",
  ],
  hotpot: ["Hot pot", "Chongqing hot pot", "Sichuan hot pot"],
  dumplings: ["Jiaozi", "Xiaolongbao", "Baozi"],
  barbecue: [
    "Chuan (food)",
    "Chuanr",
    "Yangrou chuan",
    "Barbecue in China",
    "search:kebab Kashgar",
    "search:烧烤",
    "search:intitle:kebab TurnOnTheNight",
    "search:intitle:chuan TurnOnTheNight",
    "search:intitle:barbecue TurnOnTheNight",
    "search:intitle:烤串",
    "search:intitle:烤肉",
    "search:intitle:烧烤",
    "search:intitle:羊肉串",
    "search:intitle:shaokao",
    "search:intitle:chuanr",
    "search:intitle:kebab Xinjiang",
    "search:intitle:kebab Urumqi",
    "search:intitle:kebab Turpan",
    "search:intitle:Yanji",
    "openverse:chuanr skewers",
    "openverse:lamb skewers Beijing",
    "openverse:Chinese barbecue skewers",
    "openverse:Xinjiang kebab",
    "openverse:Kashgar kebab",
    "openverse:Yanji barbecue",
    "openverse:shaokao",
    "openverse:Chinese street food skewers grill",
    "openverse:Muslim Quarter Xi'an skewers",
    "openverse:Chinese kebab",
    "openverse:Uyghur kebab",
    "openverse:Xinjiang barbecue",
    "openverse:Beijing skewers",
    "openverse:Wangfujing skewers",
    "openverse:Harbin barbecue",
    "openverse:Urumqi kebab",
    "openverse:yang rou chuan",
    "openverse:Chinese barbecue",
  ],
  dimsum: ["Dim sum", "Har gow", "Siu mai", "Char siu bao"],
  japanese: ["Sushi", "Ramen"],
  korean: ["Korean barbecue", "Bibimbap"],
  western: ["Pizza", "Hamburgers"],
  seafood: ["Steamed fish", "Chinese seafood dishes"],
  chinese: [
    "Sichuan cuisine",
    "Hunan cuisine",
    "Cantonese cuisine",
    "Kung pao chicken",
    "Mapo doufu",
  ],
  cafe: ["Latte art", "Cappuccino", "Cups of coffee"],
  tea: [
    "Gongfu tea ceremony",
    "Chinese tea",
    "Chinese tea sets",
    "Tea in China",
    "Teapots of China",
    "Yixing ware",
    "Longjing tea",
    "Pu'er tea",
    "Chinese tea culture",
  ],
  bubbletea: ["Bubble tea", "Bubble tea drinks", "Tapioca pearls", "Milk tea"],
  nightlife: ["Cocktails", "Glasses of beer", "Beer in glasses"],
  shopping: [
    "Shopping streets in China",
    "Night markets in China",
    "Markets in China",
  ],
  museum: ["Chinese bronzes", "Chinese ceramics", "Chinese jade"],
  monument: [
    "Dougong",
    "Chinese roof decorations",
    "Glazed roof tiles of China",
  ],
  spiritual: ["Incense sticks", "Incense burners in China", "Joss sticks"],
  park: ["Chinese gardens", "Nelumbo nucifera flowers", "Moon gates"],
  nature: [
    "Bamboo forests",
    "Rice terraces in China",
    "Karst landscapes in China",
  ],
  viewpoint: ["Sea of clouds", "Clouds over mountains"],
  water: [
    "River boats in China",
    "Bamboo rafts",
    "Boats in China",
    "Wupeng boats",
    "Sampans",
    "Rowing boats in China",
  ],
  show: [
    "Peking opera",
    "Sichuan opera",
    "Chinese opera",
    "Peking opera performers",
    "Beijing opera",
    "Cantonese opera",
    "Kunqu",
    "Chinese opera costumes",
  ],
  lanterns: ["Red lanterns", "Lanterns in China", "Chinese lanterns"],
  workshop: ["Chinese calligraphy", "Chinese ink brushes"],
};

const out = process.argv[2];
if (!out)
  throw new Error(
    "Usage : illustration-candidates.mts <sortie.json> [famille ...]",
  );
// Familles demandées en argument, toutes par défaut.
const only = new Set(process.argv.slice(3));

// Les photos déjà retenues ne reviennent pas dans les planches.
const kept = new Set(
  Object.values(
    JSON.parse(
      readFileSync("src/data/activities/illustrations.json", "utf8"),
    ) as Record<string, { page: string }[]>,
  )
    .flat()
    .flatMap((p) => [
      p.page,
      decodeURIComponent(p.page.split("/wiki/")[1] ?? ""),
    ]),
);

const result: Record<string, unknown[]> = {};
for (const [key, categories] of Object.entries(SOURCES)) {
  if (only.size && !only.has(key)) continue;
  const titles: string[] = [];
  const outside = new Map<string, FileInfo>();
  for (const category of categories) {
    // « openverse: » : recherche sur Openverse (Flickr et autres banques
    // libres), quand Commons ne suffit pas.
    if (category.startsWith("openverse:")) {
      const found = await openverseSearch(category.slice("openverse:".length));
      for (const [id, f] of found) {
        // Fichier Commons retrouvé par Openverse : traité comme les autres.
        const title = commonsTitle(f.url);
        if (title) {
          if (!kept.has(title.slice(5).replaceAll(" ", "_")))
            titles.push(title);
        } else if (!kept.has(f.page)) outside.set(id, f);
      }
      console.log(`${key} / ${category} : ${found.size} fichiers`);
      continue;
    }
    // « search: » : recherche plein texte dans les fichiers, pour les sujets
    // sans catégorie Commons bien remplie.
    const query = category.startsWith("search:")
      ? category.slice("search:".length)
      : null;
    const json = await mediawiki<{
      query?: {
        categorymembers?: { title: string }[];
        search?: { title: string }[];
      };
    }>(
      "commons.wikimedia.org",
      query
        ? {
            action: "query",
            list: "search",
            srnamespace: "6",
            srsearch: query,
            srlimit: "50",
          }
        : {
            action: "query",
            list: "categorymembers",
            cmtitle: `Category:${category}`,
            cmtype: "file",
            cmlimit: "200",
          },
    );
    const found = (json.query?.categorymembers ?? json.query?.search ?? [])
      .map((m) => m.title)
      .filter((t) => /\.jpe?g$/i.test(t))
      .filter((t) => !kept.has(t.replaceAll(" ", "_")));
    console.log(`${key} / ${category} : ${found.length} fichiers`);
    titles.push(...found);
    await sleep(300);
  }
  const info = await commonsFileInfo(titles, 360);
  // Openverse sert souvent la version 1024 px de Flickr, et parfois sans
  // taille (0) : seuil plus bas, la planche tranche.
  const usable = (f: FileInfo, outsideCommons: boolean) =>
    ((outsideCommons && f.width === 0) ||
      (f.width >= (outsideCommons ? 1000 : 1200) &&
        f.width >= f.height * 1.2)) &&
    isFreeLicense(f.license);
  const bySize = (a: FileInfo, b: FileInfo) =>
    b.width * b.height - a.width * a.height;
  // Les photos Openverse passent en tête : elles complètent Commons.
  const others = [...outside]
    .filter(([, f]) => usable(f, true))
    .sort(([, a], [, b]) => bySize(a, b))
    .slice(0, 24);
  result[key] = [
    ...others,
    ...[...info]
      .filter(([, f]) => usable(f, false))
      .sort(([, a], [, b]) => bySize(a, b)),
  ]
    .slice(0, 36)
    .map(([title, f]) => ({ title, ...f }));
  console.log(`${key} : ${result[key].length} candidats`);
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
