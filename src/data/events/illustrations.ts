import themes from "./illustrations.json";

// ============================================================================
// Photos d'illustration des événements
// ----------------------------------------------------------------------------
// Quand aucune photo libre ne montre l'événement lui-même, mieux vaut une
// photo du même sujet prise ailleurs (des coureurs pour un marathon, des
// pêchers en fleurs pour une floraison) qu'une vue de la ville ou du lieu à
// la mauvaise saison. La fiche le dit : « Photo d'illustration ».
//
// Une photo propre (photos.json) passe toujours avant. Relecture et
// recherche : docs/donnees/photos.md.
// ============================================================================

export interface IllustrationPhoto {
  url: string;
  page: string;
  license: string;
  artist: string;
}

export type IllustrationTheme = keyof typeof themes;

const MARATHONS = [
  "beijing-marathon",
  "dalian-international-marathon",
  "chengdu-marathon",
  "tianjin-marathon",
  "chongqing-marathon",
  "chongqing-womens-half-marathon",
  "harbin-marathon",
  "hangzhou-womens-half-marathon",
  "hangzhou-xianghu-half-marathon",
  "nanjing-xianlin-half-marathon",
  "nanjing-marathon",
  "shenzhen-marathon",
  "shenzhen-nanshan-half-marathon",
  "suzhou-jinji-lake-half-marathon",
  "guilin-half-marathon",
  "guilin-marathon",
  "lanzhou-marathon",
  "nanchang-marathon",
  "fuzhou-marathon",
  "taiyuan-marathon",
  "hefei-marathon",
  "xiangyang-marathon",
  "dunhuang-marathon",
  "qingdao-marathon",
  "wuhan-marathon",
  "zhengzhou-marathon",
  "nanning-marathon",
  "hohhot-marathon",
];

/** Thème d'illustration des événements dont la photo actuelle trompe. */
export const EVENT_THEMES: Record<string, IllustrationTheme> = {
  ...Object.fromEntries(MARATHONS.map((slug) => [slug, "course" as const])),
  "datong-lantern": "lanternes",
  "fuzhou-sanfang-lanterns": "lanternes",
  "beijing-longqing-gorge-ice-lantern": "glace",
  "tianjin-happy-valley-ice-snow": "glace",
  "zhangjiajie-winter-snow": "neige",
  "jiuzhaigou-winter-ice": "neige",
  "lanzhou-anning-peach-blossoms": "pechers",
  "kunming-yuantong-blossoms": "cerisiers",
  "kashgar-apricot-blossoms": "abricotiers",
  "chengdu-ginkgo-season": "ginkgos",
  "chongqing-wushan-red-leaves": "feuilles-rouges",
  "chengde-autumn-colors": "feuilles-rouges",
  "suzhou-dragon-boat-jinji": "bateaux-dragons",
  "yangshuo-li-river-dragon-boats": "bateaux-dragons",
  "changsha-liuyang-fireworks": "feux-artifice",
  "foshan-spring-flower-fair": "marche-aux-fleurs",
  "zhuhai-spring-flower-fair": "marche-aux-fleurs",
  "yangshuo-osmanthus": "osmanthus",
};

/** Petit hachage stable : deux événements voisins varient de photo. */
function hash(text: string): number {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Photo d'illustration d'un événement, s'il a un thème. */
export function illustrationForEvent(
  slug: string,
): IllustrationPhoto | undefined {
  const theme = EVENT_THEMES[slug];
  if (!theme) return undefined;
  const pool = themes[theme] as IllustrationPhoto[];
  return pool[hash(slug) % pool.length];
}
