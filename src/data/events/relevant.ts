import type { EventOccurrence, SinoraEvent } from "./types";

// Choisit l'occurrence pertinente : celle en cours, sinon la prochaine
// future, sinon la derniere connue.
export function relevantOccurrence(
  event: SinoraEvent,
  today = new Date().toISOString().slice(0, 10),
): EventOccurrence {
  const ongoing = event.occurrences.find(
    (o) => o.start <= today && o.end >= today,
  );
  if (ongoing) return ongoing;
  const upcoming = event.occurrences
    .filter((o) => o.start > today)
    .sort((a, b) => a.start.localeCompare(b.start));
  if (upcoming[0]) return upcoming[0];
  return (
    [...event.occurrences].sort((a, b) => b.start.localeCompare(a.start))[0] ??
    event.occurrences[0]
  );
}
