import type { EventOccurrence, SinoraEvent } from "@/data/events/types";
import { addDays, daysBetweenInclusive } from "./day-plan";

// Croisement entre un voyage (dates + villes + programme) et le calendrier
// des evenements. Fonctions pures : le catalogue est passe en argument.

/** Champs minimaux d'un evenement pour le croisement avec un voyage. */
export type EventLike = Pick<
  SinoraEvent,
  "citySlug" | "occurrences" | "popularityScore"
> & { edition?: string };

/**
 * - `same-day` : l'evenement a lieu dans la ville ou l'on se trouve ce jour-la ;
 * - `nearby` : il a lieu dans le rayon d'exploration autour de la ville du jour ;
 * - `other-day` : ville de l'itineraire, mais on n'y est pas aux bonnes dates ;
 * - `elsewhere` : ailleurs en Chine pendant le sejour.
 */
export type TripEventFit = "same-day" | "nearby" | "other-day" | "elsewhere";

export interface TripEventMatch<E extends EventLike = SinoraEvent> {
  event: E;
  occurrence: EventOccurrence;
  fit: TripEventFit;
  /** Dates du voyage pendant lesquelles l'evenement a lieu. */
  overlapDates: string[];
  /** Parmi elles, celles ou l'on est dans la ville de l'evenement. */
  presentDates: string[];
  /** Celles ou l'evenement est dans le rayon autour de la ville du jour. */
  nearbyDates: string[];
  /** Distance minimale depuis la ville du jour sur ces dates, en km. */
  distanceKm: number | null;
  /** Ville du jour depuis laquelle la distance est la plus courte. */
  fromCitySlug: string | null;
}

export interface TripWindow {
  start: string | null;
  end: string | null;
}

export interface ExploreOptions {
  /** Ville prevue pour chaque date (programme jour par jour). */
  cityByDate?: Map<string, string>;
  /** Rayon d'exploration en km ; null ou absent = desactive. */
  radiusKm?: number | null;
  /** Distance en km entre deux villes, null si inconnue. */
  distanceKm?: (a: string, b: string) => number | null;
}

const FIT_ORDER: Record<TripEventFit, number> = {
  "same-day": 0,
  nearby: 1,
  "other-day": 2,
  elsewhere: 3,
};

/** Dates communes entre une occurrence et le voyage. */
export function overlapDates(
  occurrence: EventOccurrence,
  trip: TripWindow,
): string[] {
  if (!trip.start || !trip.end) return [];
  const from = occurrence.start > trip.start ? occurrence.start : trip.start;
  const to = occurrence.end < trip.end ? occurrence.end : trip.end;
  const count = daysBetweenInclusive(from, to);
  if (count == null) return [];
  return Array.from({ length: count }, (_, i) => addDays(from, i));
}

/**
 * Liste les evenements accessibles pendant un voyage. Sans programme, une
 * ville de l'itineraire compte comme `other-day` et le rayon ne s'applique
 * pas (on ne sait pas ou l'on est chaque jour).
 */
export function eventsForTrip<E extends EventLike>(
  events: E[],
  trip: TripWindow & { cities: string[] },
  options: ExploreOptions = {},
): TripEventMatch<E>[] {
  const cityByDate = options.cityByDate ?? new Map<string, string>();
  const radius = options.radiusKm ?? null;
  const tripCities = new Set(trip.cities);
  const out: TripEventMatch<E>[] = [];

  for (const event of events) {
    for (const occurrence of event.occurrences) {
      const overlap = overlapDates(occurrence, trip);
      if (overlap.length === 0) continue;

      const present: string[] = [];
      const nearby: string[] = [];
      let best: { km: number; from: string } | null = null;
      for (const date of overlap) {
        const dayCity = cityByDate.get(date);
        if (!dayCity) continue;
        if (dayCity === event.citySlug) {
          present.push(date);
          continue;
        }
        if (radius == null || !options.distanceKm) continue;
        const km = options.distanceKm(dayCity, event.citySlug);
        if (km != null && km <= radius) {
          nearby.push(date);
          if (!best || km < best.km) best = { km, from: dayCity };
        }
      }

      const fit: TripEventFit =
        present.length > 0
          ? "same-day"
          : nearby.length > 0
            ? "nearby"
            : tripCities.has(event.citySlug)
              ? "other-day"
              : "elsewhere";
      // Une fête déclinée par ville n'a de sens que dans les villes du
      // voyage : ailleurs, elle se répéterait pour chaque ville voisine.
      if (event.edition && fit !== "same-day" && fit !== "other-day") continue;
      out.push({
        event,
        occurrence,
        fit,
        overlapDates: overlap,
        presentDates: present,
        nearbyDates: nearby,
        distanceKm: best?.km ?? null,
        fromCitySlug: best?.from ?? null,
      });
    }
  }

  return out.sort(
    (a, b) =>
      FIT_ORDER[a.fit] - FIT_ORDER[b.fit] ||
      (a.distanceKm ?? 0) - (b.distanceKm ?? 0) ||
      a.overlapDates[0].localeCompare(b.overlapDates[0]) ||
      (b.event.popularityScore ?? 0) - (a.event.popularityScore ?? 0),
  );
}

/** Evenements qui ont lieu dans une ville a une date donnee. */
export function eventsOnDay<E extends EventLike>(
  events: E[],
  date: string,
  citySlug: string,
): E[] {
  return events.filter(
    (e) =>
      e.citySlug === citySlug &&
      e.occurrences.some((o) => o.start <= date && o.end >= date),
  );
}
