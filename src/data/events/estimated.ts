import type { SinoraEvent } from "./types";

export interface EstimatedOccurrence {
  slug: string;
  citySlug: string;
  title: string;
  start: string;
  end: string;
  category: SinoraEvent["category"];
  source: SinoraEvent["source"];
  popularityScore?: number;
  /** Jours avant le début, depuis `today`. */
  inDays: number;
}

const DAY = 86_400_000;

/**
 * Occurrences encore marquées estimées qui commencent dans les `horizon`
 * prochains jours (ou ont déjà commencé sans être confirmées), triées par
 * date. Ce sont les dates à vérifier en priorité.
 */
export function estimatedToConfirm(
  events: SinoraEvent[],
  today: string,
  horizon = 120,
): EstimatedOccurrence[] {
  const t0 = Date.parse(`${today}T00:00:00Z`);
  const out: EstimatedOccurrence[] = [];
  for (const e of events) {
    for (const o of e.occurrences) {
      if (!o.estimated || o.end < today) continue;
      const inDays = Math.round(
        (Date.parse(`${o.start}T00:00:00Z`) - t0) / DAY,
      );
      if (inDays > horizon) continue;
      out.push({
        slug: e.slug,
        citySlug: e.citySlug,
        title: e.title.fr,
        start: o.start,
        end: o.end,
        category: e.category,
        source: e.source,
        popularityScore: e.popularityScore,
        inDays,
      });
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}
