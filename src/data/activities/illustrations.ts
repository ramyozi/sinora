// Photos d'illustration pour les lieux sans photo à eux : un plat, une
// boisson, un détail d'architecture... choisis selon le type de lieu ou la
// cuisine, jamais la photo d'un autre lieu. Toujours signalées comme telles.

import type { Activity, ActivityCategory } from "./types";
import pools from "./illustrations.json";

export interface Illustration {
  url: string;
  page: string;
  license?: string;
  artist?: string;
}

export type IllustrationKey =
  | "noodles"
  | "hotpot"
  | "dumplings"
  | "barbecue"
  | "dimsum"
  | "japanese"
  | "korean"
  | "western"
  | "seafood"
  | "chinese"
  | "cafe"
  | "tea"
  | "bubbletea"
  | "nightlife"
  | "shopping"
  | "museum"
  | "monument"
  | "spiritual"
  | "park"
  | "nature"
  | "viewpoint"
  | "water"
  | "show"
  | "lanterns"
  | "workshop";

const BY_CATEGORY: Record<ActivityCategory, IllustrationKey> = {
  food: "chinese",
  cafe: "cafe",
  "tea-house": "tea",
  nightlife: "nightlife",
  karaoke: "nightlife",
  thrill: "park",
  shopping: "shopping",
  museum: "museum",
  monument: "monument",
  iconic: "monument",
  "historic-quarter": "lanterns",
  spiritual: "spiritual",
  zen: "spiritual",
  park: "park",
  stroll: "park",
  "photo-spot": "park",
  nature: "nature",
  hiking: "nature",
  excursion: "nature",
  "multi-day": "nature",
  viewpoint: "viewpoint",
  cruise: "water",
  show: "show",
  workshop: "workshop",
  cinema: "lanterns",
  gaming: "lanterns",
  transport: "lanterns",
};

/** Cuisine OpenStreetMap vers famille de plats, par ordre de priorité. */
const CUISINES: [RegExp, IllustrationKey][] = [
  [/bubble_tea/, "bubbletea"],
  [/coffee/, "cafe"],
  [/(^|;)tea($|;)/, "tea"],
  [/noodle|ramen_chinese|lamian/, "noodles"],
  [/hot_?pot/, "hotpot"],
  [/dumpling|jiaozi|baozi|xiaolongbao/, "dumplings"],
  [/dim_sum|cantonese/, "dimsum"],
  [/barbecue|bbq|kebab|grill|skewer/, "barbecue"],
  [/japanese|sushi|ramen/, "japanese"],
  [/korean/, "korean"],
  [/seafood|fish/, "seafood"],
  [/pizza|italian|burger|american|western|french|steak|sandwich/, "western"],
];

export function illustrationKey(activity: Activity): IllustrationKey {
  const cuisine = activity.osm?.cuisine?.toLowerCase();
  if (cuisine && ["food", "cafe", "tea-house"].includes(activity.category)) {
    for (const [pattern, key] of CUISINES)
      if (pattern.test(cuisine)) return key;
  }
  return BY_CATEGORY[activity.category] ?? "lanterns";
}

/** Même lieu, même photo : choix stable d'après le slug. */
function stableIndex(slug: string, size: number): number {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % size;
}

export function illustrationFor(
  activity: Activity,
  available: Partial<Record<IllustrationKey, Illustration[]>> = pools,
): Illustration | null {
  const key = illustrationKey(activity);
  const pool = available[key]?.length
    ? available[key]
    : available[BY_CATEGORY[activity.category]];
  if (!pool?.length) return null;
  return pool[stableIndex(activity.slug, pool.length)];
}

/** Vrai si le lieu a une photo de lui-même (et non une illustration). */
export function hasOwnPhoto(activity: Activity): boolean {
  return (
    !!activity.coverWikiTitle ||
    (!!activity.coverImageUrl && !activity.coverIsIllustration)
  );
}

/** Lieux avec une photo d'eux-mêmes d'abord, ordre conservé sinon. */
export function ownPhotosFirst<T extends Activity>(list: T[]): T[] {
  return list
    .map((a, i) => ({ a, i, own: hasOwnPhoto(a) ? 0 : 1 }))
    .sort((x, y) => x.own - y.own || x.i - y.i)
    .map(({ a }) => a);
}
