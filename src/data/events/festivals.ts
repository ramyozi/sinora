import type { City, LocalizedText } from "@/data/cities/types";
import type { EventCategory, EventCrowd, SinoraEvent } from "./types";

// Grandes fêtes du calendrier chinois, déclinées dans chaque ville.
//
// Elles ont lieu partout en Chine, mais une ville sans événement affichait
// une liste vide. Chaque fête devient donc une édition locale : elle apparaît
// quand une ville est choisie (page ville, filtre ville, carnet de voyage),
// pas dans la vue nationale où une seule ligne suffirait.
//
// Les dates suivent le calendrier lunaire (Qingming suit le calendrier
// solaire). Elles sont figées ici, vérifiées par festivals.test.ts.

export type FestivalKey =
  | "spring-festival"
  | "lantern-festival"
  | "qingming"
  | "dragon-boat"
  | "qixi"
  | "mid-autumn"
  | "double-ninth";

interface Festival {
  key: FestivalKey;
  category: EventCategory;
  crowd: EventCrowd;
  /** Article Wikipédia anglais, pour l'extrait et la photo de repli. */
  wikiTitle: string;
  /** Photo Wikimedia Commons choisie, qui montre la fête en Chine. */
  imageUrl?: string;
  /** Jour principal par année. */
  days: Record<number, string>;
  /** Jours avant et après le jour principal couverts par l'édition. */
  before: number;
  after: number;
  title: LocalizedText;
  summary: LocalizedText;
  niche: string[];
}

export const FESTIVALS: Festival[] = [
  {
    key: "spring-festival",
    category: "national",
    crowd: "extreme",
    wikiTitle: "Chinese New Year",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Red_lanterns_and_phoenix_lantern_display_at_Shibati_entrance,_Chongqing.jpg",
    days: { 2026: "2026-02-17", 2027: "2027-02-06", 2028: "2028-01-26" },
    before: 1,
    after: 6,
    title: {
      fr: "Nouvel An chinois à {city}",
      en: "Chinese New Year in {city}",
      zh: "{city}春节",
    },
    summary: {
      fr: "La plus grande fête de l'année : réveillon en famille, raviolis, enveloppes rouges et pétards à minuit. À {city}, les temples et les foires de printemps débordent les premiers jours, mais beaucoup de commerces ferment et les trains sont pris d'assaut avant et après.",
      en: "The biggest holiday of the year: family reunion dinner, dumplings, red envelopes and firecrackers at midnight. In {city}, temples and spring fairs overflow in the first days, but many shops close and trains are packed before and after.",
      zh: "一年中最重要的节日：除夕团圆饭、饺子、红包和午夜的鞭炮。{city}的寺庙和庙会在头几天人山人海，但不少商铺歇业，节前节后火车票一票难求。",
    },
    niche: ["famille", "tradition", "jours fériés"],
  },
  {
    key: "lantern-festival",
    category: "lantern",
    crowd: "dense",
    wikiTitle: "Lantern Festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/China-Shanghai-YuGarden-the_Lantern_Festival-2012_1846.JPG",
    days: { 2026: "2026-03-03", 2027: "2027-02-20", 2028: "2028-02-09" },
    before: 0,
    after: 0,
    title: {
      fr: "Fête des Lanternes à {city}",
      en: "Lantern Festival in {city}",
      zh: "{city}元宵节",
    },
    summary: {
      fr: "Quinze jours après le Nouvel An, la première pleine lune clôt les fêtes. À {city}, les rues et les parcs s'illuminent de lanternes, on y résout des devinettes accrochées aux lampions et on mange des tangyuan, boulettes de riz gluant fourrées.",
      en: "Fifteen days after New Year, the first full moon closes the holiday. In {city}, streets and parks light up with lanterns, people solve riddles hung on them and eat tangyuan, stuffed glutinous rice balls.",
      zh: "春节后第十五天，第一个满月为新年画上句号。{city}的街道和公园挂满花灯，人们猜灯谜、吃汤圆。",
    },
    niche: ["lanternes", "nocturne", "tradition"],
  },
  {
    key: "qingming",
    category: "religious",
    crowd: "modere",
    wikiTitle: "Qingming Festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Cemetery_in_China.jpg",
    days: { 2026: "2026-04-05", 2027: "2027-04-05", 2028: "2028-04-04" },
    before: 1,
    after: 1,
    title: {
      fr: "Qingming à {city}",
      en: "Qingming Festival in {city}",
      zh: "{city}清明节",
    },
    summary: {
      fr: "La fête de la clarté pure : les familles nettoient les tombes de leurs ancêtres et y déposent fleurs et offrandes, puis profitent du printemps. À {city}, les cimetières et les routes de banlieue se remplissent, les parcs aussi, avec des cerfs-volants.",
      en: "The pure brightness festival: families sweep their ancestors' tombs and leave flowers and offerings, then enjoy the spring. In {city}, cemeteries and suburban roads fill up, and so do the parks, with kites in the air.",
      zh: "清明时节，家家扫墓祭祖、献花供奉，随后踏青赏春。{city}的墓园和郊区道路车流不断，公园里也放起了风筝。",
    },
    niche: ["tradition", "printemps", "jours fériés"],
  },
  {
    key: "dragon-boat",
    category: "festival",
    crowd: "dense",
    wikiTitle: "Dragon Boat Festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Dragon_Boat_race,_China.jpg",
    days: { 2026: "2026-06-19", 2027: "2027-06-09", 2028: "2028-05-28" },
    before: 0,
    after: 0,
    title: {
      fr: "Fête des Bateaux-dragons à {city}",
      en: "Dragon Boat Festival in {city}",
      zh: "{city}端午节",
    },
    summary: {
      fr: "Le cinquième jour du cinquième mois, on honore le poète Qu Yuan. À {city}, on mange des zongzi, pyramides de riz gluant enveloppées de feuilles de bambou, on suspend de l'armoise aux portes et, là où il y a de l'eau, des courses de bateaux-dragons s'affrontent au son des tambours.",
      en: "On the fifth day of the fifth month, the poet Qu Yuan is remembered. In {city}, people eat zongzi, glutinous rice wrapped in bamboo leaves, hang mugwort on doors and, wherever there is water, dragon boats race to the beat of drums.",
      zh: "五月初五纪念诗人屈原。{city}家家包粽子、门挂艾草，有水的地方还会在鼓声中赛龙舟。",
    },
    niche: ["tradition", "gastronomie", "jours fériés"],
  },
  {
    key: "qixi",
    category: "festival",
    crowd: "modere",
    wikiTitle: "Qixi Festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Niulang_and_Zhinv_(Long_Corridor).JPG",
    days: { 2026: "2026-08-19", 2027: "2027-08-08", 2028: "2028-08-26" },
    before: 0,
    after: 0,
    title: {
      fr: "Qixi, la Saint-Valentin chinoise à {city}",
      en: "Qixi, Chinese Valentine's Day in {city}",
      zh: "{city}七夕节",
    },
    summary: {
      fr: "Le septième soir du septième mois, la légende du bouvier et de la tisserande réunit les amoureux. À {city}, les fleuristes et les restaurants affichent complet, et les quartiers animés le soir se remplissent de couples.",
      en: "On the seventh evening of the seventh month, the legend of the cowherd and the weaver girl brings couples together. In {city}, florists and restaurants are fully booked and the lively evening districts fill with couples.",
      zh: "七月初七，牛郎织女的传说让有情人相聚。{city}的花店和餐厅爆满，夜晚热闹的街区随处可见情侣。",
    },
    niche: ["en couple", "nocturne"],
  },
  {
    key: "mid-autumn",
    category: "festival",
    crowd: "dense",
    wikiTitle: "Mid-Autumn Festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Mid-Autumn_Festival-beijing.jpg",
    days: { 2026: "2026-09-25", 2027: "2027-09-15", 2028: "2028-10-03" },
    before: 0,
    after: 1,
    title: {
      fr: "Fête de la Mi-automne à {city}",
      en: "Mid-Autumn Festival in {city}",
      zh: "{city}中秋节",
    },
    summary: {
      fr: "La fête de la Lune : sous la pleine lune la plus ronde de l'année, les familles se retrouvent autour de gâteaux de lune et de thé. À {city}, les pâtisseries croulent sous les boîtes de gâteaux, les parcs et les bords de l'eau accueillent lanternes et promeneurs le soir.",
      en: "The Moon Festival: under the roundest full moon of the year, families gather over mooncakes and tea. In {city}, bakeries are stacked with mooncake boxes, and parks and waterfronts welcome lanterns and strollers in the evening.",
      zh: "中秋赏月：一年中最圆的月亮下，家人围坐品月饼、喝茶。{city}的糕点铺摆满月饼礼盒，夜晚的公园和水边灯笼点点、游人如织。",
    },
    niche: ["famille", "nocturne", "gastronomie"],
  },
  {
    key: "double-ninth",
    category: "festival",
    crowd: "modere",
    wikiTitle: "Double Ninth Festival",
    days: { 2026: "2026-10-18", 2027: "2027-10-08", 2028: "2028-10-26" },
    before: 0,
    after: 0,
    title: {
      fr: "Double Neuf à {city}",
      en: "Double Ninth Festival in {city}",
      zh: "{city}重阳节",
    },
    summary: {
      fr: "Le neuvième jour du neuvième mois, on monte sur les hauteurs, on admire les chrysanthèmes et on fête les aînés. À {city}, les collines et les points de vue attirent les marcheurs, et les jardins exposent leurs chrysanthèmes.",
      en: "On the ninth day of the ninth month, people climb heights, admire chrysanthemums and honour their elders. In {city}, hills and viewpoints draw walkers and gardens put their chrysanthemums on show.",
      zh: "九月初九登高望远、赏菊敬老。{city}的山丘和观景点吸引登高的人群，园林里菊花盛开。",
    },
    niche: ["aînés", "nature", "tradition"],
  },
];

function shift(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function fill(text: LocalizedText, city: City): LocalizedText {
  return {
    fr: text.fr.replaceAll("{city}", city.name.fr),
    en: text.en.replaceAll("{city}", city.name.en),
    zh: text.zh.replaceAll("{city}", city.name.zh),
  };
}

/** Slug d'une édition locale, par exemple « mid-autumn-lanzhou ». */
export function editionSlug(key: FestivalKey, citySlug: string): string {
  return `${key}-${citySlug}`;
}

/**
 * Vrai quand la ville a déjà son propre événement ce jour-là (le défilé du
 * Nouvel An de Hong Kong, par exemple) : l'édition générique ferait doublon.
 * Les événements longs (saison des lanternes sur plusieurs semaines) ne
 * comptent pas.
 */
function coveredBy(day: string, own: SinoraEvent[]): boolean {
  return own.some((e) =>
    e.occurrences.some((o) => {
      if (o.start > day || o.end < day) return false;
      const days =
        (Date.parse(`${o.end}T00:00:00Z`) -
          Date.parse(`${o.start}T00:00:00Z`)) /
        86_400_000;
      return days <= 10;
    }),
  );
}

/** Éditions locales des fêtes pour toutes les villes. */
export function buildFestivalEditions(
  cities: City[],
  existing: SinoraEvent[],
): SinoraEvent[] {
  const byCity = new Map<string, SinoraEvent[]>();
  for (const e of existing) {
    const list = byCity.get(e.citySlug) ?? [];
    list.push(e);
    byCity.set(e.citySlug, list);
  }
  const out: SinoraEvent[] = [];
  for (const city of cities) {
    const own = byCity.get(city.slug) ?? [];
    for (const f of FESTIVALS) {
      const occurrences = Object.values(f.days)
        .filter((day) => !coveredBy(day, own))
        .map((day) => ({
          start: shift(day, -f.before),
          end: shift(day, f.after),
        }));
      if (occurrences.length === 0) continue;
      out.push({
        slug: editionSlug(f.key, city.slug),
        title: fill(f.title, city),
        summary: fill(f.summary, city),
        category: f.category,
        citySlug: city.slug,
        crowd: f.crowd,
        eventPriority: "low",
        travelImpact: "none",
        recommendedStayExtensionDays: 0,
        wikiTitle: f.wikiTitle,
        ...(f.imageUrl ? { imageUrl: f.imageUrl } : {}),
        occurrences,
        niche: f.niche,
        source: "static",
        popularityScore: 35,
        edition: f.key,
      });
    }
  }
  return out;
}
