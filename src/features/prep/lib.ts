import type { Season } from "@/data/cities/types";
import type { TimelineBucket } from "@/data/pretrip/timeline";

/** Décalage de chaque palier du calendrier par rapport au départ, en jours. */
export const TIMELINE_OFFSET: Record<TimelineBucket, number> = {
  "j-30": -30,
  "j-15": -15,
  "j-7": -7,
  "j-1": -1,
};

/** Saison d'une date ISO (hémisphère nord, découpage météorologique). */
export function seasonOfDate(iso: string): Season {
  const month = Number(iso.slice(5, 7));
  if (month >= 3 && month <= 5) return "printemps";
  if (month >= 6 && month <= 8) return "ete";
  if (month >= 9 && month <= 11) return "automne";
  return "hiver";
}

/** Part cochée d'une liste, en pourcentage entier. */
export function progressOf(
  keys: string[],
  checked: Record<string, true>,
): { done: number; total: number; percent: number } {
  const total = keys.length;
  const done = keys.filter((k) => checked[k]).length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

/** Date ISO décalée de `days` jours (négatif pour reculer). */
export function shiftDate(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const ms =
    Date.parse(`${toIso}T12:00:00Z`) - Date.parse(`${fromIso}T12:00:00Z`);
  return Math.round(ms / 86_400_000);
}
