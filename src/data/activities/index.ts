import { beijingActivities } from "./dataset/beijing";
import { shanghaiActivities } from "./dataset/shanghai";
import { chengduActivities } from "./dataset/chengdu";
import { xianActivities } from "./dataset/xian";
import { leisureActivities } from "./dataset/loisirs";
import { withLeisure } from "./leisure";
import { generatedActivities } from "./generated";
import { voyageByCity } from "./voyage";
import { osmByCity } from "./osm";
import { osmLeisureByCity } from "./osm-loisirs";
import { withPlaceSummary } from "./summary";
import { getAllCities } from "../cities";
import { voyageAliasRedirects } from "../../services/activities/voyage/build";
import { isExcludedGenerated, REPLACED_GENERATED_SLUGS } from "./excluded";
import { computeEditorialScore } from "./scoring";
import type { Activity } from "./types";
import commonsPhotos from "./photos.json";
import { illustrationFor } from "./illustrations";
import { isPhotoUrl } from "@/lib/wikimedia";

// ============================================================================
// Point d'entree du module Activites
// ----------------------------------------------------------------------------
// Le dataset est separe par ville pour rester scalable : ajouter une ville =
// un fichier de plus, importe ici. Pas de chargement paresseux pour l'instant
// (volume raisonnable), mais l'architecture s'y prete (import dynamique par
// citySlug le jour ou le dataset explosera).
// ============================================================================

export type {
  Activity,
  ActivityBadge,
  ActivityBudget,
  ActivityCategory,
  ActivityCrowd,
  ActivityDifficulty,
  ActivityDuration,
  ActivityImmersion,
  ActivityReview,
  ActivitySetting,
  ActivitySource,
  ActivityTouristLevel,
  WeatherSensitivity,
} from "./types";

export {
  categoryMeta,
  categoriesByGroup,
  categoryGroups,
  groupGradient,
  allCategories,
  allBadges,
  difficulties,
  budgets,
  crowds,
  touristLevels,
  settings,
  budgetRank,
  difficultyRank,
  type CategoryGroup,
  type CategoryMeta,
} from "./tags";

export {
  applyFilters,
  countActiveFilters,
  emptyFilters,
  fuzzyMatch,
  sortActivities,
  type ActivityFilters,
  type ActivitySort,
} from "./filters";

export {
  computeEditorialScore,
  sortByEditorialScore,
  pickFeatured,
} from "./scoring";

// Dataset curated : ecrit a la main, qualite editoriale maximale.
export const curatedActivities: Activity[] = [
  ...beijingActivities,
  ...shanghaiActivities,
  ...chengduActivities,
  ...xianActivities,
  ...leisureActivities,
];

// Catalogue hybride : le curated d'abord (prioritaire), puis le tier genere.
// Le pipeline dedoublonne deja le genere contre le curated ; on filtre ici
// par slug en plus, par securite, le curated gagnant toujours.
const curatedSlugs = new Set(curatedActivities.map((a) => a.slug));
const baseActivities: Activity[] = [
  ...curatedActivities,
  ...generatedActivities.filter(
    (a) => !curatedSlugs.has(a.slug) && !isExcludedGenerated(a.slug),
  ),
];

// Fiches Wikivoyage : elles enrichissent les lieux deja connus et ajoutent
// les autres (restaurants, bars, sites que les sources ouvertes ratent).
const voyageEnrich = new Map(
  Object.values(voyageByCity).flatMap((c) => Object.entries(c.enrich)),
);
const baseSlugs = new Set(baseActivities.map((a) => a.slug));
const cityRefs = new Map(getAllCities().map((c) => [c.slug, c]));
// Lieux generes au resume generique (« Musee a Pekin. ») : on y ajoute leur
// position par rapport au centre-ville.
const placed = (activity: Activity): Activity => {
  const a = withLeisure(activity);
  const city = cityRefs.get(a.citySlug);
  return a.source === "generated" && city ? withPlaceSummary(a, city) : a;
};

export const activities: Activity[] = [
  ...baseActivities.map((a) => {
    const voyage = voyageEnrich.get(a.slug);
    return placed(voyage ? { ...a, voyage } : a);
  }),
  ...Object.values(voyageByCity).flatMap((c) =>
    c.added
      .filter((a) => !baseSlugs.has(a.slug) && !isExcludedGenerated(a.slug))
      .map(placed),
  ),
  // Adresses de quartier OpenStreetMap (restaurants, cafes, bars, marches).
  ...Object.values(osmByCity).flatMap((c) =>
    c.added.filter((a) => !isExcludedGenerated(a.slug)).map(withLeisure),
  ),
  // Lieux de loisirs OpenStreetMap (karting, parcs aquatiques, luges...).
  ...Object.values(osmLeisureByCity).flatMap((c) =>
    c.added.filter((a) => !isExcludedGenerated(a.slug)),
  ),
];

/** « Auteur, licence » quand on les connaît. */
function credit(p: { artist?: string; license?: string }): string | undefined {
  const parts = [p.artist?.trim(), p.license?.trim()].filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

// Photos Wikimedia Commons trouvees pour les lieux qui n'en avaient pas
// (scripts/photos/activity-photos.mts). Le lien de la page du fichier sert
// d'attribution.
const photos: Record<
  string,
  { url: string; page: string; license?: string; artist?: string }
> = commonsPhotos;
for (const [i, a] of activities.entries()) {
  const photo = photos[a.slug];
  if (photo && !a.coverImageUrl && !a.coverWikiTitle)
    activities[i] = {
      ...a,
      coverImageUrl: photo.url,
      coverImageAttribution: photo.page,
      coverImageCredit: credit(photo),
    };
}

// Une carte ou un logo en couverture ne montre pas le lieu : on l'ecarte.
for (const [i, a] of activities.entries()) {
  if (a.coverImageUrl && !isPhotoUrl(a.coverImageUrl))
    activities[i] = {
      ...a,
      coverImageUrl: undefined,
      coverImageAttribution: undefined,
    };
}

// Les lieux restés sans photo recoivent une photo d'illustration de leur
// type (plat, boisson, detail d'architecture), signalee comme telle.
for (const [i, a] of activities.entries()) {
  if (a.coverImageUrl || a.coverWikiTitle) continue;
  const picture = illustrationFor(a);
  if (picture)
    activities[i] = {
      ...a,
      coverImageUrl: picture.url,
      coverImageAttribution: picture.page,
      coverImageCredit: credit(picture),
      coverIsIllustration: true,
    };
}

// Index par slug pour un acces O(1) depuis les pages de detail.
const bySlug = new Map(activities.map((a) => [a.slug, a]));

export function getAllActivities(): Activity[] {
  return activities;
}

export function getActivityBySlug(slug: string): Activity | undefined {
  return bySlug.get(slug);
}

// Lieux generes par racine de slug (sans l'identifiant final), pour les
// adresses d'une generation precedente.
const byStem = new Map<string, Activity[]>();
for (const a of activities) {
  if (!a.slug.startsWith("gen-")) continue;
  const stem = a.slug.replace(/-\d+$/, "");
  byStem.set(stem, [...(byStem.get(stem) ?? []), a]);
}

// Fiches Wikivoyage fusionnees avec un lieu existant (meme lieu, autre nom).
const VOYAGE_REDIRECTS = voyageAliasRedirects();

/**
 * Slug actuel d'une ancienne adresse : fiche remplacee, ou meme lieu revenu
 * avec un autre identifiant OSM ou Wikidata. Null si rien ne correspond.
 */
export function resolveActivitySlug(slug: string): string | null {
  if (bySlug.has(slug)) return slug;
  const replaced = REPLACED_GENERATED_SLUGS[slug];
  if (replaced && replaced !== slug) return resolveActivitySlug(replaced);
  const merged = VOYAGE_REDIRECTS[slug];
  if (merged) return byStem.get(merged)?.[0]?.slug ?? null;
  if (!slug.startsWith("gen-")) return null;
  const same = byStem.get(slug.replace(/-\d+$/, ""));
  return same?.length === 1 ? same[0]!.slug : null;
}

export function getActivitiesByCity(citySlug: string): Activity[] {
  return activities.filter((a) => a.citySlug === citySlug);
}

export function getActivitiesByCategory(category: string): Activity[] {
  return activities.filter((a) => a.category === category);
}

// Resout une liste de slugs en activites (pour relatedActivities). Ignore les
// slugs inconnus pour rester robuste a un dataset partiellement rempli.
export function resolveActivities(slugs: string[]): Activity[] {
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((a): a is Activity => Boolean(a));
}

// Nombre d'activites par ville : utile pour les compteurs de l'UI.
export function activityCountByCity(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const a of activities) {
    counts[a.citySlug] = (counts[a.citySlug] ?? 0) + 1;
  }
  return counts;
}

// Suggestions liees a une activite : on combine les relations explicites du
// dataset et un repli "meme ville, meme groupe" trie par score editorial.
export function relatedFor(activity: Activity, limit = 4): Activity[] {
  const explicit = resolveActivities(activity.relatedActivities ?? []);
  if (explicit.length >= limit) return explicit.slice(0, limit);

  const seen = new Set([activity.slug, ...explicit.map((a) => a.slug)]);
  const fallback = activities
    .filter(
      (a) =>
        !seen.has(a.slug) &&
        a.citySlug === activity.citySlug &&
        a.category === activity.category,
    )
    .sort((a, b) => computeEditorialScore(b) - computeEditorialScore(a));

  return [...explicit, ...fallback].slice(0, limit);
}
