import type { SinoraEvent } from "@/data/events";
import { selectOccurrences, type EventEntry } from "@/data/events/filters";

/** Premier et dernier jour d'un mois `yyyy-mm`. */
export function monthRange(month: string): { start: string; end: string } {
  const start = `${month}-01`;
  const last = new Date(`${start}T00:00:00Z`);
  last.setUTCMonth(last.getUTCMonth() + 1);
  last.setUTCDate(0);
  return { start, end: last.toISOString().slice(0, 10) };
}

/**
 * Nombre d'événements de chacun des `n` mois à partir de celui de `today`.
 * `count` applique les filtres actifs à la liste du mois.
 */
export function monthCounts(
  events: SinoraEvent[],
  today: string,
  n: number,
  count: (entries: EventEntry[]) => number = (e) => e.length,
): { month: string; count: number }[] {
  const out: { month: string; count: number }[] = [];
  const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
  for (let i = 0; i < n; i++) {
    const month = d.toISOString().slice(0, 7);
    const { start, end } = monthRange(month);
    const entries = selectOccurrences(events, today, start, end);
    // Un événement ne compte qu'une fois par mois.
    const unique = entries.filter(
      (e, j) => entries.findIndex((x) => x.event.slug === e.event.slug) === j,
    );
    out.push({ month, count: count(unique) });
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return out;
}
