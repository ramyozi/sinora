import { citySearchTerms } from "@/data/cities/search-terms";
import type {
  EventCategory,
  EventCrowd,
  EventOccurrence,
  SinoraEvent,
} from "./types";

// Filtres et tris du calendrier des evenements. Fonctions pures, testees,
// utilisees par l'explorateur (etat lu depuis l'URL).

export type EventSort = "date" | "popularity" | "name" | "duration";

export const EVENT_SORTS: EventSort[] = [
  "date",
  "popularity",
  "name",
  "duration",
];

export interface EventFilterState {
  query: string;
  categories: EventCategory[];
  cities: string[];
  crowds: EventCrowd[];
  /** Fenetre de dates (yyyy-mm-dd), bornes incluses. */
  from: string | null;
  to: string | null;
  /** Rayon autour des villes choisies, en km. */
  radiusKm: number | null;
  sort: EventSort;
}

export const emptyEventFilters: EventFilterState = {
  query: "",
  categories: [],
  cities: [],
  crowds: [],
  from: null,
  to: null,
  radiusKm: null,
  sort: "date",
};

export interface EventEntry<E extends SinoraEvent = SinoraEvent> {
  event: E;
  occurrence: EventOccurrence;
}

/**
 * Occurrences a afficher. Sans fenetre de dates : une seule par evenement,
 * celle en cours sinon la prochaine. Avec fenetre : toutes celles qui la
 * chevauchent, en ignorant celles deja terminees.
 */
export function selectOccurrences<E extends SinoraEvent>(
  events: E[],
  today: string,
  from: string | null = null,
  to: string | null = null,
): EventEntry<E>[] {
  const out: EventEntry<E>[] = [];
  const windowStart = from && from > today ? from : today;
  for (const event of events) {
    const future = event.occurrences
      .filter((o) => o.end >= today)
      .sort((a, b) => a.start.localeCompare(b.start));
    if (!from && !to) {
      if (future[0]) out.push({ event, occurrence: future[0] });
      continue;
    }
    for (const occurrence of future) {
      if (occurrence.end < windowStart) continue;
      if (to && occurrence.start > to) continue;
      out.push({ event, occurrence });
    }
  }
  return out;
}

export interface FilterContext {
  /** Distance en km entre deux villes, null si inconnue. */
  distanceKm?: (a: string, b: string) => number | null;
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const searchIndex = new WeakMap<SinoraEvent, string>();

// Texte indexé : titres et résumés, lieu, et nom de la ville dans les trois langues.
function searchableText(event: SinoraEvent): string {
  const cached = searchIndex.get(event);
  if (cached) return cached;
  const text = normalize(
    [
      event.title.fr,
      event.title.en,
      event.title.zh,
      event.summary.fr,
      event.summary.en,
      event.summary.zh,
      event.venue?.fr,
      event.venue?.en,
      event.venue?.zh,
      citySearchTerms(event.citySlug),
    ]
      .filter(Boolean)
      .join(" "),
  );
  searchIndex.set(event, text);
  return text;
}

/** Applique tous les filtres (hors tri). */
export function filterEntries<E extends SinoraEvent>(
  entries: EventEntry<E>[],
  state: EventFilterState,
  context: FilterContext = {},
): EventEntry<E>[] {
  const tokens = normalize(state.query).split(/\s+/).filter(Boolean);
  const cities = new Set(state.cities);
  const categories = new Set(state.categories);
  const crowds = new Set(state.crowds);

  return entries.filter(({ event }) => {
    // Fête déclinée dans une ville : seulement pour les villes choisies, pas
    // dans la vue nationale ni via le rayon (une ligne par ville voisine).
    if (event.edition && !cities.has(event.citySlug)) return false;
    if (categories.size > 0 && !categories.has(event.category)) return false;
    if (crowds.size > 0 && !crowds.has(event.crowd)) return false;
    if (cities.size > 0 && !cities.has(event.citySlug)) {
      const radius = state.radiusKm;
      if (radius == null || !context.distanceKm) return false;
      const near = state.cities.some((c) => {
        const km = context.distanceKm!(c, event.citySlug);
        return km != null && km <= radius;
      });
      if (!near) return false;
    }
    if (tokens.length > 0) {
      const haystack = searchableText(event);
      if (!tokens.every((t) => haystack.includes(t))) return false;
    }
    return true;
  });
}

function durationDays(o: EventOccurrence): number {
  return (
    Math.round(
      (Date.parse(`${o.end}T00:00:00Z`) - Date.parse(`${o.start}T00:00:00Z`)) /
        86_400_000,
    ) + 1
  );
}

/** Trie les entrees ; la date sert toujours de critere secondaire. */
export function sortEntries<E extends SinoraEvent>(
  entries: EventEntry<E>[],
  sort: EventSort,
  titleOf: (event: E) => string,
): EventEntry<E>[] {
  const byDate = (a: EventEntry<E>, b: EventEntry<E>) =>
    a.occurrence.start.localeCompare(b.occurrence.start);
  const sorted = [...entries];
  switch (sort) {
    case "popularity":
      return sorted.sort(
        (a, b) =>
          (b.event.popularityScore ?? 0) - (a.event.popularityScore ?? 0) ||
          byDate(a, b),
      );
    case "name":
      return sorted.sort(
        (a, b) =>
          titleOf(a.event).localeCompare(titleOf(b.event)) || byDate(a, b),
      );
    case "duration":
      return sorted.sort(
        (a, b) =>
          durationDays(a.occurrence) - durationDays(b.occurrence) ||
          byDate(a, b),
      );
    default:
      return sorted.sort(byDate);
  }
}

/** Regroupe par mois de debut (yyyy-mm), dans l'ordre d'arrivee. */
export const ONGOING_GROUP = "ongoing";

/**
 * Regroupe des entrees triees par date de debut. Avec `today`, celles deja
 * commencees forment un groupe `ONGOING_GROUP` en tete, au lieu d'apparaitre
 * sous le mois (parfois lointain) de leur debut.
 */
export function groupByMonth<T extends { occurrence: EventOccurrence }>(
  entries: T[],
  today?: string,
): { month: string; entries: T[] }[] {
  const groups: { month: string; entries: T[] }[] = [];
  const ongoing = today
    ? entries.filter((e) => e.occurrence.start < today)
    : [];
  if (ongoing.length > 0)
    groups.push({ month: ONGOING_GROUP, entries: ongoing });
  for (const entry of entries) {
    if (today && entry.occurrence.start < today) continue;
    const month = entry.occurrence.start.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

export type OccurrenceStatus =
  | { kind: "ongoing"; daysLeft: number }
  | { kind: "upcoming"; inDays: number }
  | { kind: "past" };

/** Situe une occurrence par rapport au jour courant. */
export function occurrenceStatus(
  occurrence: EventOccurrence,
  today: string,
): OccurrenceStatus {
  const diff = (a: string, b: string) =>
    Math.round(
      (Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) /
        86_400_000,
    );
  if (occurrence.end < today) return { kind: "past" };
  if (occurrence.start <= today)
    return { kind: "ongoing", daysLeft: diff(today, occurrence.end) };
  return { kind: "upcoming", inDays: diff(today, occurrence.start) };
}

export type FilterRelaxation =
  | { kind: "radius"; radiusKm: number }
  | { kind: "widen-dates"; from: string; to: string }
  | { kind: "without-query" }
  | { kind: "without-categories" }
  | { kind: "without-crowds" }
  | { kind: "without-cities" }
  | { kind: "without-dates" };

function shiftMonth(
  iso: string,
  months: number,
  edge: "start" | "end",
): string {
  const d = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months + (edge === "end" ? 1 : 0));
  if (edge === "end") d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
}

/**
 * Pistes pour assouplir des filtres qui ne donnent rien, de la plus proche de
 * l'intention de depart a la plus large. Chaque piste ne touche qu'un critere.
 */
export function filterRelaxations(
  state: EventFilterState,
  radii: number[],
): FilterRelaxation[] {
  const out: FilterRelaxation[] = [];
  if (state.cities.length > 0) {
    const wider = radii.find((r) => r > (state.radiusKm ?? 0));
    if (wider) out.push({ kind: "radius", radiusKm: wider });
  }
  if (state.from && state.to) {
    out.push({
      kind: "widen-dates",
      from: shiftMonth(state.from, -1, "start"),
      to: shiftMonth(state.to, 1, "end"),
    });
  }
  if (state.query) out.push({ kind: "without-query" });
  if (state.categories.length > 0) out.push({ kind: "without-categories" });
  if (state.crowds.length > 0) out.push({ kind: "without-crowds" });
  if (state.cities.length > 0) out.push({ kind: "without-cities" });
  if (state.from || state.to) out.push({ kind: "without-dates" });
  return out;
}

/** Applique une piste a l'etat des filtres. */
export function applyRelaxation(
  state: EventFilterState,
  relaxation: FilterRelaxation,
): EventFilterState {
  switch (relaxation.kind) {
    case "radius":
      return { ...state, radiusKm: relaxation.radiusKm };
    case "widen-dates":
      return { ...state, from: relaxation.from, to: relaxation.to };
    case "without-query":
      return { ...state, query: "" };
    case "without-categories":
      return { ...state, categories: [] };
    case "without-crowds":
      return { ...state, crowds: [] };
    case "without-cities":
      return { ...state, cities: [], radiusKm: null };
    case "without-dates":
      return { ...state, from: null, to: null };
  }
}
