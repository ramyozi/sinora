import { readFileSync, writeFileSync } from "node:fs";
import { commonsFileInfo, isFreeLicense, mediawiki, sleep } from "./commons";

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
    .map((p) => decodeURIComponent(p.page.split("/wiki/")[1] ?? "")),
);

const result: Record<string, unknown[]> = {};
for (const [key, categories] of Object.entries(SOURCES)) {
  if (only.size && !only.has(key)) continue;
  const titles: string[] = [];
  for (const category of categories) {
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
  result[key] = [...info]
    .filter(
      ([, f]) =>
        f.width >= 1200 &&
        f.width >= f.height * 1.2 &&
        isFreeLicense(f.license),
    )
    .sort(([, a], [, b]) => b.width * b.height - a.width * a.height)
    .slice(0, 36)
    .map(([title, f]) => ({ title, ...f }));
  console.log(`${key} : ${result[key].length} candidats`);
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
