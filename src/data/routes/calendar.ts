import type { CrowdedPeriod } from "./types";

/**
 * Fenêtres calendaires des pics touristiques en Chine, dates en Asie/Shanghai.
 *
 * Les congés suivent les avis annuels du Conseil des affaires de l'État
 * (国务院办公厅关于部分节假日安排的通知), publiés début novembre pour l'année
 * suivante : 2026 publié le 4 novembre 2025, 2027 le 5 novembre 2026.
 * Ajouter 2028 dès la publication de l'avis, vers novembre 2027.
 *
 * Le Chunyun (migration du Nouvel An) couvre 40 jours à partir de 15 jours
 * avant le Nouvel An lunaire. Dates 2026 officielles ; 2027 calculées sur la
 * même règle, à confirmer à l'annonce du ministère des Transports en janvier.
 */
export interface PeakWindow {
  kind: CrowdedPeriod;
  /** Inclusif, format AAAA-MM-JJ. */
  start: string;
  /** Inclusif, format AAAA-MM-JJ. */
  end: string;
  /** Année du pic, pour le rendu UI. */
  year: number;
}

const w = (kind: CrowdedPeriod, start: string, end: string): PeakWindow => ({
  kind,
  start,
  end,
  year: Number(start.slice(0, 4)),
});

export const peakWindows: PeakWindow[] = [
  w("new-year", "2026-01-01", "2026-01-03"),
  w("chunyun", "2026-02-02", "2026-03-13"),
  w("spring-festival", "2026-02-15", "2026-02-23"),
  w("qingming", "2026-04-04", "2026-04-06"),
  w("may-day", "2026-05-01", "2026-05-05"),
  w("dragon-boat", "2026-06-19", "2026-06-21"),
  w("summer-peak", "2026-07-01", "2026-08-31"),
  w("mid-autumn", "2026-09-25", "2026-09-27"),
  w("national-day", "2026-10-01", "2026-10-01"),
  w("golden-week", "2026-10-01", "2026-10-07"),

  w("new-year", "2027-01-01", "2027-01-03"),
  w("chunyun", "2027-01-22", "2027-03-02"),
  w("spring-festival", "2027-02-05", "2027-02-13"),
  w("qingming", "2027-04-03", "2027-04-05"),
  w("may-day", "2027-05-01", "2027-05-05"),
  w("dragon-boat", "2027-06-09", "2027-06-09"),
  w("summer-peak", "2027-07-01", "2027-08-31"),
  w("mid-autumn", "2027-09-15", "2027-09-15"),
  w("national-day", "2027-10-01", "2027-10-01"),
  w("golden-week", "2027-10-01", "2027-10-07"),
];

function dateKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Retourne les fenêtres pic qui chevauchent l'intervalle [from, to].
 * Si `to` est omis, on regarde from + 90 jours par défaut.
 */
export function peakWindowsBetween(from: Date, to?: Date): PeakWindow[] {
  const start = dateKey(from);
  const end = to
    ? dateKey(to)
    : dateKey(new Date(from.getTime() + 90 * 86_400_000));
  return peakWindows.filter((w) => w.end >= start && w.start <= end);
}

/**
 * Vrai si la date donnée tombe à l'intérieur d'une fenêtre pic.
 */
export function isPeakDate(date: Date): PeakWindow | null {
  const key = dateKey(date);
  return peakWindows.find((w) => key >= w.start && key <= w.end) ?? null;
}

/**
 * Filtre les fenêtres pertinentes pour un itinéraire selon les périodes
 * d'affluence déclarées par ses segments.
 */
export function peakWindowsRelevant(
  segmentPeriods: CrowdedPeriod[],
  from: Date,
  to?: Date,
): PeakWindow[] {
  const set = new Set(segmentPeriods);
  return peakWindowsBetween(from, to).filter((w) => set.has(w.kind));
}

/**
 * Périodes de foule qui chevauchent un séjour, bornes incluses (AAAA-MM-JJ).
 * La fête nationale, comprise dans la Golden Week, n'est pas répétée.
 */
export function peakWindowsForStay(start: string, end: string): PeakWindow[] {
  return peakWindows
    .filter((p) => p.kind !== "national-day")
    .filter((p) => p.end >= start && p.start <= end)
    .sort((a, b) => a.start.localeCompare(b.start));
}
