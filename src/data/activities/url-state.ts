import type { Season } from "@/data/cities/types";
import { emptyFilters, type ActivityFilters } from "./filters";
import type {
  ActivityBudget,
  ActivityCategory,
  ActivityCrowd,
  ActivityDifficulty,
  ActivitySetting,
  ActivityTouristLevel,
} from "./types";

// Filtres des activités dans l'adresse de la page.
//
// Avec plus de 2 000 activités, la liste est filtrée et paginée côté serveur :
// le navigateur ne reçoit que la page affichée. Tous les filtres vivent donc
// dans l'URL, lue par la page serveur comme par le panneau de filtres.

type Getter = (key: string) => string | null;

const LIST_KEYS = {
  cities: "city",
  categories: "category",
  budgets: "budget",
  difficulties: "difficulty",
  seasons: "season",
  crowds: "crowd",
  touristLevels: "level",
  settings: "setting",
} as const;

const FLAG_KEYS = {
  familyFriendly: "family",
  soloFriendly: "solo",
  nightActivity: "night",
  rainCompatible: "rain",
} as const;

/** Toutes les clés d'URL utilisées par les filtres. */
export const ACTIVITY_FILTER_KEYS = [
  "q",
  "maxdur",
  "niche",
  ...Object.values(LIST_KEYS),
  ...Object.values(FLAG_KEYS),
];

function list(get: Getter, key: string): string[] {
  const raw = get(key);
  return raw ? raw.split(",").filter(Boolean) : [];
}

export function filtersFromParams(get: Getter): ActivityFilters {
  const maxdur = Number(get("maxdur"));
  return {
    ...emptyFilters,
    query: get("q") ?? "",
    cities: list(get, LIST_KEYS.cities),
    categories: list(get, LIST_KEYS.categories) as ActivityCategory[],
    budgets: list(get, LIST_KEYS.budgets) as ActivityBudget[],
    difficulties: list(get, LIST_KEYS.difficulties) as ActivityDifficulty[],
    seasons: list(get, LIST_KEYS.seasons) as Season[],
    crowds: list(get, LIST_KEYS.crowds) as ActivityCrowd[],
    touristLevels: list(get, LIST_KEYS.touristLevels) as ActivityTouristLevel[],
    settings: list(get, LIST_KEYS.settings) as ActivitySetting[],
    maxDurationMinutes: Number.isFinite(maxdur) && maxdur > 0 ? maxdur : 0,
    familyFriendly: get(FLAG_KEYS.familyFriendly) === "1",
    soloFriendly: get(FLAG_KEYS.soloFriendly) === "1",
    nightActivity: get(FLAG_KEYS.nightActivity) === "1",
    rainCompatible: get(FLAG_KEYS.rainCompatible) === "1",
    niche: get("niche"),
  };
}

/** Patch d'URL correspondant à des filtres (null retire la clé). */
export function filtersToParams(
  f: ActivityFilters,
): Record<string, string | string[] | null> {
  const out: Record<string, string | string[] | null> = {
    q: f.query.trim() || null,
    maxdur: f.maxDurationMinutes > 0 ? String(f.maxDurationMinutes) : null,
    niche: f.niche,
  };
  for (const [field, key] of Object.entries(LIST_KEYS)) {
    const values = f[field as keyof typeof LIST_KEYS] as string[];
    out[key] = values.length > 0 ? values : null;
  }
  for (const [field, key] of Object.entries(FLAG_KEYS)) {
    out[key] = f[field as keyof typeof FLAG_KEYS] ? "1" : null;
  }
  return out;
}

/** Lecteur pour les searchParams d'une page serveur. */
export function getterFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): Getter {
  return (key) => {
    const v = sp[key];
    return typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? null) : null;
  };
}
