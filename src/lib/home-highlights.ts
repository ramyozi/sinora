import type { EventOccurrence, SinoraEvent } from "@/data/events";

export interface Highlight {
  event: SinoraEvent;
  occurrence: EventOccurrence;
}

/**
 * Temps fort a mettre en avant : parmi les occurrences en cours ou qui
 * commencent dans les `horizonDays` jours, la plus populaire.
 */
export function nextHighlight(
  events: SinoraEvent[],
  today: string,
  horizonDays = 45,
): Highlight | null {
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + horizonDays);
  const horizon = limit.toISOString().slice(0, 10);
  let best: Highlight | null = null;
  for (const event of events) {
    for (const occurrence of event.occurrences) {
      if (occurrence.end < today || occurrence.start > horizon) continue;
      // Les evenements qui durent toute une saison ne sont pas des temps forts.
      const days =
        (Date.parse(occurrence.end) - Date.parse(occurrence.start)) /
        86_400_000;
      if (days > 62) continue;
      const score = event.popularityScore ?? 0;
      if (!best || score > (best.event.popularityScore ?? 0)) {
        best = { event, occurrence };
      }
    }
  }
  return best;
}

/** Nombre d'evenements dont une occurrence touche le mois `yyyy-mm`. */
export function eventsInMonth(events: SinoraEvent[], month: string): number {
  const first = `${month}-01`;
  const last = `${month}-31`;
  return events.filter((e) =>
    e.occurrences.some((o) => o.start <= last && o.end >= first),
  ).length;
}

/** Nombre d'evenements avec une occurrence a venir ou en cours. */
export function upcomingEventCount(
  events: SinoraEvent[],
  today: string,
): number {
  return events.filter((e) => e.occurrences.some((o) => o.end >= today)).length;
}
