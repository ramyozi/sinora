import { writeFileSync } from "node:fs";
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
    "Chinese barbecue",
    "Chuanr",
    "Yangrou chuan",
    "Skewered food",
    "Grilled skewers",
    "search:chuanr skewers",
    "search:yangrou chuan lamb skewers",
    "search:Chinese barbecue skewers night market",
    "search:Uyghur kebab Xinjiang",
    "search:Yanbian barbecue",
    "search:烤串",
    "search:lamb skewers",
    "search:skewers Beijing",
    "search:kebab Kashgar",
    "search:street barbecue China",
    "search:barbecue Yanji",
    "search:shashlik Urumqi",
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
      .filter((t) => /\.jpe?g$/i.test(t));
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
    .slice(0, 24)
    .map(([title, f]) => ({ title, ...f }));
  console.log(`${key} : ${result[key].length} candidats`);
}
writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
