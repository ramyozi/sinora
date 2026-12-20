import type { Locale } from "@/i18n/config";
import type { SavedTrip } from "@/features/travel-journal";
import { localizedPath } from "@/lib/navigation";

/** Page programme d'un voyage du carnet. */
export function tripPath(tripId: string, locale: Locale): string {
  return localizedPath(`/journal/${encodeURIComponent(tripId)}`, locale);
}

// Construit l'URL de reprise vers /route-planner avec tout l'etat necessaire.
// Le planner side-server desencode et seed l'etat du builder a l'identique.
export function buildResumeUrl(trip: SavedTrip, locale: Locale): string {
  const params = new URLSearchParams();
  if (trip.cities.length) params.set("cities", trip.cities.join(","));
  if (trip.style) params.set("style", trip.style);
  if (trip.originSlug) params.set("origin", trip.originSlug);
  if (trip.destinationSlug) params.set("destination", trip.destinationSlug);
  if (trip.profile) params.set("profile", trip.profile);
  if (trip.diet.length) params.set("diet", trip.diet.join(","));
  if (trip.interests.length) params.set("interests", trip.interests.join(","));
  if (trip.dates.start) params.set("eventStart", trip.dates.start);
  if (trip.dates.end) params.set("eventEnd", trip.dates.end);
  params.set("tripId", trip.id);
  return `${localizedPath("/route-planner", locale)}?${params.toString()}`;
}
