import type { ActivityCategory } from "@/data/activities/types";
import { phrases, type Phrase } from "./phrases";

/**
 * Phrases utiles à montrer sur la fiche d'un lieu, selon sa catégorie.
 * Trois ou quatre phrases, de la plus utile à la moins utile sur place.
 */
const SETS = {
  restaurant: ["menu", "want-this", "not-spicy", "bill"],
  drink: ["want-this", "how-much", "takeaway", "alipay"],
  shop: ["how-much", "too-expensive", "discount", "alipay"],
  visit: ["how-to", "how-much", "toilets", "excuse-me"],
  ride: ["how-to", "this-goes-to", "get-off", "to-this-address"],
  venue: ["how-much", "alipay", "toilets", "excuse-me"],
} as const;

const BY_CATEGORY: Record<ActivityCategory, keyof typeof SETS> = {
  food: "restaurant",
  cafe: "drink",
  "tea-house": "drink",
  shopping: "shop",
  hiking: "visit",
  viewpoint: "visit",
  monument: "visit",
  "historic-quarter": "visit",
  museum: "visit",
  park: "visit",
  stroll: "visit",
  "photo-spot": "visit",
  zen: "visit",
  nature: "visit",
  spiritual: "visit",
  iconic: "visit",
  cruise: "ride",
  transport: "ride",
  excursion: "ride",
  "multi-day": "ride",
  show: "venue",
  nightlife: "venue",
  gaming: "venue",
  karaoke: "venue",
  thrill: "visit",
  workshop: "venue",
  cinema: "venue",
};

const bySlug = new Map(phrases.map((p) => [p.slug, p]));

export function phrasesForPlace(category: ActivityCategory): Phrase[] {
  const set = SETS[BY_CATEGORY[category] ?? "visit"];
  return set.map((slug) => bySlug.get(slug)).filter((p): p is Phrase => !!p);
}
