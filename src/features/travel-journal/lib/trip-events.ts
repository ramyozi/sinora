import type { EventOccurrence, SinoraEvent } from "@/data/events/types";

/** Champs minimaux d'un evenement pour le croisement avec un voyage. */
export type EventLike = Pick<
  SinoraEvent,
  "citySlug" | "occurrences" | "popularityScore"
>;
import { addDays, daysBetweenInclusive } from "./day-plan";

// Croisement entre un voyage (dates + villes + programme) et le calendrier
// des evenements. Fonctions pures : le catalogue est passe en argument.

/**
 * - `same-day` : l'evenement a lieu dans la ville ou l'on se trouve ce jour-la ;
 * - `other-day` : ville de l'itineraire, mais on n'y est pas aux bonnes dates ;
 * - `elsewhere` : ailleurs en Chine pendant le sejour.
 */
export type TripEventFit = "same-day" | "other-day" | "elsewhere";

export interface TripEventMatch<E extends EventLike = SinoraEvent> {
  event: E;
  occurrence: EventOccurrence;
  fit: TripEventFit;
  /** Dates du voyage pendant lesquelles l'evenement a lieu. */
  overlapDates: string[];
  /** Parmi elles, celles ou l'on est dans la ville de l'evenement. */
  presentDates: string[];
}

export interface TripWindow {
  start: string | null;
  end: string | null;
}

const FIT_ORDER: Record<TripEventFit, number> = {
  "same-day": 0,
  "other-day": 1,
  elsewhere: 2,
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
 * Liste les evenements accessibles pendant un voyage.
 *
 * @param cityByDate ville prevue pour chaque date (programme jour par jour).
 *   Sans programme, une ville de l'itineraire compte comme `other-day`.
 */
export function eventsForTrip<E extends EventLike>(
  events: E[],
  trip: TripWindow & { cities: string[] },
  cityByDate: Map<string, string> = new Map(),
): TripEventMatch<E>[] {
  const tripCities = new Set(trip.cities);
  const out: TripEventMatch<E>[] = [];

  for (const event of events) {
    for (const occurrence of event.occurrences) {
      const overlap = overlapDates(occurrence, trip);
      if (overlap.length === 0) continue;
      const present = overlap.filter(
        (d) => cityByDate.get(d) === event.citySlug,
      );
      const fit: TripEventFit =
        present.length > 0
          ? "same-day"
          : tripCities.has(event.citySlug)
            ? "other-day"
            : "elsewhere";
      out.push({
        event,
        occurrence,
        fit,
        overlapDates: overlap,
        presentDates: present,
      });
    }
  }

  return out.sort(
    (a, b) =>
      FIT_ORDER[a.fit] - FIT_ORDER[b.fit] ||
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
