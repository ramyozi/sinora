import { FESTIVALS, type FestivalKey } from "@/data/events/festivals";

// Habillage de la bêta 2.0 pendant les grandes fêtes chinoises : couleurs du
// bandeau, motif et carte de la fête sur l'accueil. La navigation, les
// contrastes et les données ne changent pas.

export type SeasonKey =
  | "nouvelan"
  | "lanternes"
  | "qingming"
  | "duanwu"
  | "qixi"
  | "miautomne"
  | "semainedor"
  | "dongzhi";

export type SeasonMotif =
  "lanterns" | "willow" | "waves" | "stars" | "moon" | "crowd" | "snow";

export { SEASON_COOKIE } from "./season-cookie";

export interface SeasonDef {
  key: SeasonKey;
  /** Jour principal par année. */
  days: Record<number, string>;
  /** Jours d'affichage avant et après le jour principal. */
  before: number;
  after: number;
  /** Prioritaire quand deux périodes se chevauchent. */
  priority: number;
  hanzi: string;
  watermark: string;
  motif: SeasonMotif;
  /** Dégradé du bandeau marine, toujours assez sombre pour du texte blanc. */
  background: string;
  accent: string;
  motifColor: string;
  /** Catégorie d'événements à proposer depuis la carte de la fête. */
  eventCategory?: string;
}

function festivalDays(key: FestivalKey): Record<number, string> {
  const f = FESTIVALS.find((x) => x.key === key);
  if (!f) throw new Error(`Fête inconnue : ${key}`);
  return f.days;
}

export const SEASONS: SeasonDef[] = [
  {
    key: "nouvelan",
    days: festivalDays("spring-festival"),
    before: 14,
    after: 14,
    priority: 1,
    hanzi: "春节",
    watermark: "春",
    motif: "lanterns",
    background: "linear-gradient(135deg,#7a0a1c 0%,#9e1027 55%,#b0122b 100%)",
    accent: "#f2c14e",
    motifColor: "#f2c14e",
    eventCategory: "national",
  },
  {
    key: "lanternes",
    days: festivalDays("lantern-festival"),
    before: 6,
    after: 1,
    priority: 2,
    hanzi: "元宵节",
    watermark: "灯",
    motif: "lanterns",
    background: "linear-gradient(135deg,#5a1a08 0%,#8a300a 60%,#a63a0c 100%)",
    accent: "#ffd166",
    motifColor: "#ffd166",
    eventCategory: "lantern",
  },
  {
    key: "qingming",
    days: festivalDays("qingming"),
    before: 3,
    after: 1,
    priority: 2,
    hanzi: "清明",
    watermark: "清",
    motif: "willow",
    background: "linear-gradient(135deg,#21402a 0%,#2f5539 60%,#3c6847 100%)",
    accent: "#cfe3c2",
    motifColor: "#cfe3c2",
  },
  {
    key: "duanwu",
    days: festivalDays("dragon-boat"),
    before: 8,
    after: 2,
    priority: 2,
    hanzi: "端午节",
    watermark: "端",
    motif: "waves",
    background: "linear-gradient(135deg,#063a40 0%,#0a5357 55%,#0b5e62 100%)",
    accent: "#9fe0d6",
    motifColor: "#9fe0d6",
    eventCategory: "festival",
  },
  {
    key: "qixi",
    days: festivalDays("qixi"),
    before: 3,
    after: 0,
    priority: 2,
    hanzi: "七夕",
    watermark: "夕",
    motif: "stars",
    background: "linear-gradient(135deg,#231a3e 0%,#382856 60%,#45306b 100%)",
    accent: "#e8ddf7",
    motifColor: "#e8ddf7",
  },
  {
    key: "miautomne",
    days: festivalDays("mid-autumn"),
    before: 7,
    after: 2,
    priority: 2,
    hanzi: "中秋节",
    watermark: "月",
    motif: "moon",
    background: "linear-gradient(135deg,#0e1433 0%,#1b2357 60%,#2a3170 100%)",
    accent: "#f3d58a",
    motifColor: "#f3d58a",
  },
  {
    key: "semainedor",
    days: { 2026: "2026-10-01", 2027: "2027-10-01", 2028: "2028-10-01" },
    before: 6,
    after: 6,
    priority: 1,
    hanzi: "国庆节",
    watermark: "庆",
    motif: "crowd",
    background: "linear-gradient(135deg,#4a2408 0%,#6e360d 60%,#8a4310 100%)",
    accent: "#fcd9b8",
    motifColor: "#fcd9b8",
  },
  {
    key: "dongzhi",
    days: { 2026: "2026-12-22", 2027: "2027-12-22", 2028: "2028-12-21" },
    before: 7,
    after: 14,
    priority: 1,
    hanzi: "冬至",
    watermark: "冬",
    motif: "snow",
    background: "linear-gradient(135deg,#0c2340 0%,#163a60 60%,#1c4673 100%)",
    accent: "#e3f0fb",
    motifColor: "#e3f0fb",
  },
];

function shift(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

export interface ActiveSeason {
  def: SeasonDef;
  /** Jour principal de l'édition en cours. */
  day: string;
  /** Jours avant le jour principal : 0 le jour même, négatif après. */
  daysUntil: number;
}

/**
 * Fête dont la période couvre `today` (yyyy-mm-dd), ou null. Quand deux
 * périodes se chevauchent, la plus prioritaire puis la plus proche gagne.
 */
/** Clés de toutes les fêtes, dans l'ordre de déclaration. */
export const SEASON_KEYS: SeasonKey[] = SEASONS.map((s) => s.key);

/** Définition d'une fête d'après sa clé. */
export function seasonByKey(key: SeasonKey): SeasonDef | undefined {
  return SEASONS.find((s) => s.key === key);
}

/** Date du jour en Chine, au format yyyy-mm-dd. */
export function chinaToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function activeSeason(today: string): ActiveSeason | null {
  const year = Number(today.slice(0, 4));
  const found: ActiveSeason[] = [];
  for (const def of SEASONS) {
    for (const y of [year - 1, year, year + 1]) {
      const day = def.days[y];
      if (!day) continue;
      if (today >= shift(day, -def.before) && today <= shift(day, def.after)) {
        found.push({ def, day, daysUntil: daysBetween(today, day) });
      }
    }
  }
  found.sort(
    (a, b) =>
      b.def.priority - a.def.priority ||
      Math.abs(a.daysUntil) - Math.abs(b.daysUntil),
  );
  return found[0] ?? null;
}

/** Fêtes d'une année, dans l'ordre du calendrier. */
export function seasonsOfYear(year: number): { key: SeasonKey; day: string }[] {
  return SEASONS.filter((s) => s.days[year])
    .map((s) => ({ key: s.key, day: s.days[year] }))
    .sort((a, b) => a.day.localeCompare(b.day));
}
