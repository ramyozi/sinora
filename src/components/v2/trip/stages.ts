/** Une étape du voyage : une ville et les jours consécutifs qu'on y passe. */
export interface TripStage {
  slug: string;
  start: string | null;
  end: string | null;
  days: number;
}

/**
 * Regroupe les jours consécutifs passés dans la même ville. Sans programme
 * daté, chaque ville de l'itinéraire devient une étape sans dates.
 */
export function tripStages(
  days: { date: string; citySlug: string | null }[],
  stops: string[],
): TripStage[] {
  const sorted = days
    .filter((d): d is { date: string; citySlug: string } => !!d.citySlug)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0)
    return stops.map((slug) => ({ slug, start: null, end: null, days: 0 }));

  const stages: TripStage[] = [];
  for (const d of sorted) {
    const last = stages.at(-1);
    if (last && last.slug === d.citySlug) {
      last.end = d.date;
      last.days += 1;
    } else {
      stages.push({ slug: d.citySlug, start: d.date, end: d.date, days: 1 });
    }
  }
  return stages;
}
