import type { DailyDay } from "../types/daily";

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Ajoute un jour dans la même ville juste après `afterDate` et décale les jours
 * suivants d'un jour. Les libellés « Jour n » générés sont renumérotés ; un
 * libellé modifié à la main est gardé tel quel.
 *
 * Renvoie les jours du voyage mis à jour et la nouvelle date de fin, ou null si
 * `afterDate` n'est pas un jour du programme.
 */
export function extendStay(
  days: DailyDay[],
  afterDate: string,
  dayLabel: (n: number) => string,
  make: (template: DailyDay) => DailyDay,
): { days: DailyDay[]; lastDate: string } | null {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const at = sorted.findIndex((d) => d.date === afterDate);
  if (at === -1) return null;

  const base = sorted[at];
  const added = {
    ...make(base),
    date: addDays(afterDate, 1),
    label: dayLabel(at + 2),
    citySlug: base.citySlug,
    travelFrom: null,
    body: "",
  };
  const shifted = sorted.slice(at + 1).map((d, i) => ({
    ...d,
    date: addDays(d.date, 1),
    label: d.label === dayLabel(at + 2 + i) ? dayLabel(at + 3 + i) : d.label,
  }));
  const result = [...sorted.slice(0, at + 1), added, ...shifted];
  return { days: result, lastDate: result[result.length - 1].date };
}
