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

/**
 * Prochains temps forts pour la page d'accueil : occurrences en cours ou qui
 * commencent dans `horizonDays` jours, un seul créneau par événement, triées
 * par date de début. Les événements de toute une saison sont écartés.
 */
export function upcomingHighlights(
  events: SinoraEvent[],
  today: string,
  limit = 3,
  horizonDays = 120,
): Highlight[] {
  const end = new Date(`${today}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + horizonDays);
  const horizon = end.toISOString().slice(0, 10);
  const picks: Highlight[] = [];
  for (const event of events) {
    const occurrence = event.occurrences
      .filter((o) => o.end >= today && o.start <= horizon)
      .filter(
        (o) => (Date.parse(o.end) - Date.parse(o.start)) / 86_400_000 <= 62,
      )
      .sort((a, b) => a.start.localeCompare(b.start))[0];
    if (occurrence) picks.push({ event, occurrence });
  }
  return picks
    .sort(
      (a, b) =>
        a.occurrence.start.localeCompare(b.occurrence.start) ||
        (b.event.popularityScore ?? 0) - (a.event.popularityScore ?? 0),
    )
    .slice(0, limit);
}
