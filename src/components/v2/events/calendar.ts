import type { EventOccurrence, SinoraEvent } from "@/data/events";

export interface CalendarEntry {
  event: SinoraEvent;
  occurrence: EventOccurrence;
}

export interface CalendarMonth {
  /** AAAA-MM */
  month: string;
  /** Cases du lundi au dimanche ; null pour les jours hors du mois. */
  cells: ({ date: string; items: CalendarEntry[] } | null)[];
  /** Événements du mois, dans l'ordre des jours. */
  entries: CalendarEntry[];
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Range les événements par mois et par jour. Un événement déjà commencé est
 * placé à aujourd'hui, pour qu'il reste visible ; sinon à son premier jour.
 */
export function calendarMonths(
  entries: CalendarEntry[],
  today: string,
): CalendarMonth[] {
  const byDay = new Map<string, CalendarEntry[]>();
  for (const entry of entries) {
    const day = entry.occurrence.start < today ? today : entry.occurrence.start;
    byDay.set(day, [...(byDay.get(day) ?? []), entry]);
  }
  const months = [
    ...new Set([...byDay.keys()].map((d) => d.slice(0, 7))),
  ].sort();

  return months.map((month) => {
    const [y, m] = month.split("-").map(Number);
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    // getUTCDay : 0 = dimanche ; la grille commence le lundi.
    const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    const cells: CalendarMonth["cells"] = Array.from(
      { length: lead },
      () => null,
    );
    const monthEntries: CalendarEntry[] = [];
    for (let d = 1; d <= days; d++) {
      const date = `${month}-${pad(d)}`;
      const items = byDay.get(date) ?? [];
      cells.push({ date, items });
      monthEntries.push(...items);
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return { month, cells, entries: monthEntries };
  });
}
