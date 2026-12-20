import type { SavedTrip } from "../types/trip";

/**
 * Voyage a mettre en avant dans le carnet : celui en cours en priorite,
 * sinon le prochain depart. Les voyages archives ou termines sont ignores,
 * de meme que ceux sans date de debut.
 */
export function pickNextTrip(
  trips: SavedTrip[],
  today: string,
): SavedTrip | null {
  const candidates = trips.filter(
    (t) => t.status !== "archived" && t.status !== "completed" && t.dates.start,
  );
  const ongoing = candidates
    .filter(
      (t) =>
        t.dates.start! <= today && (t.dates.end ?? t.dates.start!) >= today,
    )
    .sort((a, b) => a.dates.start!.localeCompare(b.dates.start!));
  if (ongoing[0]) return ongoing[0];
  const upcoming = candidates
    .filter((t) => t.dates.start! > today)
    .sort((a, b) => a.dates.start!.localeCompare(b.dates.start!));
  return upcoming[0] ?? null;
}
