import type { Locale } from "@/i18n/config";
import { localizedPath } from "@/lib/navigation";

// Pages à enregistrer pour consulter un voyage sans réseau : le voyage, le
// carnet, les phrases utiles, les villes du parcours, les événements et
// activités liés.

interface TripLike {
  id: string;
  cities: string[];
  pinnedEventSlugs: string[];
}

interface ItemRef {
  kind: "event" | "activity";
  slug: string;
}

export function tripOfflineUrls({
  locale,
  trip,
  cityEventSlugs,
  refs,
}: {
  locale: Locale;
  trip: TripLike;
  /** Événements des villes du voyage pendant ses dates. */
  cityEventSlugs: string[];
  /** Liens du programme jour par jour. */
  refs: ItemRef[];
}): string[] {
  const urls = [
    localizedPath(`/journal/${trip.id}`, locale),
    localizedPath("/journal", locale),
    // Phrases utiles, pour se faire comprendre sur place.
    localizedPath("/preparer/phrases", locale),
    ...trip.cities.map((slug) =>
      localizedPath(`/destinations/${slug}`, locale),
    ),
    ...[...trip.pinnedEventSlugs, ...cityEventSlugs].map((slug) =>
      localizedPath(`/events/${slug}`, locale),
    ),
    ...refs.map((ref) =>
      localizedPath(
        `/${ref.kind === "event" ? "events" : "activites"}/${ref.slug}`,
        locale,
      ),
    ),
  ];
  return [...new Set(urls)];
}

/** Fichiers référencés par une page : images relayées, scripts et styles. */
export function pageAssets(html: string): string[] {
  const found = new Set<string>();
  const re = /(?:src|href|srcSet|srcset)="([^"]+)"/g;
  for (const match of html.matchAll(re)) {
    for (const part of match[1].split(",")) {
      const url = part.trim().split(/\s+/)[0].replace(/&amp;/g, "&");
      if (url.startsWith("/media/") || url.startsWith("/_next/static/")) {
        found.add(url);
      }
    }
  }
  return [...found];
}
