import { events as core } from "./dataset";
import eventPhotos from "./photos.json";
import { illustrationForEvent } from "./illustrations";
import { eventsAdditions } from "./dataset-additions";
import { eventsSeasonal } from "./dataset-seasonal";
import { eventsWave2 } from "./dataset-wave2";
import { eventsWave3 } from "./dataset-wave3";
import { eventsWave4 } from "./dataset-wave4";
import { buildFestivalEditions } from "./festivals";
import { getAllCities } from "@/data/cities";
import { placesWithin } from "@/lib/geo";
import { registerEventProvider, StaticEventProvider } from "./provider";
import type { EventOccurrence, SinoraEvent } from "./types";
export { EVENT_SLUG_REDIRECTS } from "./redirects";

export type {
  EventCategory,
  EventCrowd,
  EventOccurrence,
  EventPriority,
  EventTravelImpact,
  EventSource,
  EventExternalLink,
  SinoraEvent,
} from "./types";

// Catalogue complet : noyau initial, expansion M4.1, rendez-vous saisonniers
// et deuxième vague des grandes villes.
export const events: SinoraEvent[] = [
  ...core,
  ...eventsAdditions,
  ...eventsSeasonal,
  ...eventsWave2,
  ...eventsWave3,
  ...eventsWave4,
].map(withPhoto);

/**
 * Photos Commons relues à la main pour les événements qui reprenaient la
 * photo de leur ville (scripts/photos/event-photos.mts, issue #455).
 */
function withPhoto(event: SinoraEvent): SinoraEvent {
  const own = (eventPhotos as Record<string, EventPhoto>)[event.slug];
  // Sans photo propre, une photo d'illustration du même sujet remplace une
  // photo qui ne montrait que le lieu, ou la mauvaise saison.
  const illustration = own ? undefined : illustrationForEvent(event.slug);
  const photo = own ?? illustration;
  if (!photo || (own && event.imageUrl)) return event;
  const credit = [photo.artist, photo.license].filter(Boolean).join(", ");
  return {
    ...event,
    imageUrl: photo.url,
    wikiImage: undefined,
    imageCredit: credit || undefined,
    ...(illustration ? { imageIllustration: true } : {}),
  };
}

interface EventPhoto {
  url: string;
  page: string;
  license?: string;
  artist?: string;
}

// Grandes fêtes déclinées dans chaque ville (festivals.ts). Elles ne servent
// qu'une fois une ville choisie : la vue nationale, l'accueil et le plan du
// site gardent le catalogue éditorial seul.
export const festivalEditions: SinoraEvent[] = buildFestivalEditions(
  getAllCities(),
  events,
);
const catalog: SinoraEvent[] = [...events, ...festivalEditions];

// Auto-enregistrement du provider statique avec le catalogue complet.
// Les futurs providers (API) s'ajoutent via registerEventProvider.
registerEventProvider(new StaticEventProvider(events));

export {
  defaultPopularity,
  fetchGlobalEvents,
  fetchCityEvents,
  normalizeEvents,
  registerEventProvider,
  StaticEventProvider,
  type EventProvider,
} from "./provider";

/**
 * Catalogue éditorial. Avec `editions: true`, ajoute les fêtes déclinées dans
 * chaque ville (listes filtrables par ville, carnet, pages détail).
 */
export function getAllEvents(
  options: { editions?: boolean } = {},
): SinoraEvent[] {
  return options.editions ? catalog : events;
}

export function getEventBySlug(slug: string): SinoraEvent | undefined {
  return catalog.find((e) => e.slug === slug);
}

export function getEventsByCity(citySlug: string): SinoraEvent[] {
  return catalog.filter((e) => e.citySlug === citySlug);
}

/**
 * Evenements similaires a un evenement donne, pour la section "a decouvrir
 * aussi" de la page detail. Score : meme ville (+3), meme categorie (+2),
 * occurrence proche dans le temps (+1). Trie par score decroissant.
 */
export function getSimilarEvents(event: SinoraEvent, limit = 3): SinoraEvent[] {
  const earliest = (e: SinoraEvent): string =>
    e.occurrences.map((o) => o.start).sort()[0] ?? "";
  const ref = earliest(event);

  const scored = events
    .filter((e) => e.slug !== event.slug)
    .map((e) => {
      let score = 0;
      if (e.citySlug === event.citySlug) score += 3;
      if (e.category === event.category) score += 2;
      // Proximite temporelle : meme mois de demarrage.
      if (ref && earliest(e).slice(0, 7) === ref.slice(0, 7)) score += 1;
      return { event: e, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.event);
}

/**
 * Trouve les occurrences d'evenements qui chevauchent une fenetre de dates.
 * Retourne les paires { event, occurrence } pour un traitement aval.
 */
export function eventsBetween(
  from: Date,
  to: Date,
): Array<{ event: SinoraEvent; occurrence: EventOccurrence }> {
  const start = dateKey(from);
  const end = dateKey(to);
  const out: Array<{ event: SinoraEvent; occurrence: EventOccurrence }> = [];
  for (const event of catalog) {
    for (const occ of event.occurrences) {
      if (occ.end >= start && occ.start <= end) {
        out.push({ event, occurrence: occ });
      }
    }
  }
  return out;
}

/**
 * Occurrences a venir pour une ville donnee, dans une fenetre de N jours.
 */
export function upcomingEventsForCity(
  citySlug: string,
  windowDays = 365,
  from: Date = new Date(),
): Array<{ event: SinoraEvent; occurrence: EventOccurrence }> {
  const to = new Date(from.getTime() + windowDays * 86_400_000);
  return eventsBetween(from, to).filter((e) => e.event.citySlug === citySlug);
}

function dateKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Rayon par défaut des « villes voisines » : une excursion ou un court trajet. */
export const NEARBY_RADIUS_KM = 300;

/**
 * Événements à venir dans les villes voisines d'une ville (hors fêtes
 * nationales déclinées partout), avec la distance. Triés par date.
 */
export function upcomingEventsNearCity(
  citySlug: string,
  radiusKm = NEARBY_RADIUS_KM,
  windowDays = 365,
  from: Date = new Date(),
): Array<{
  event: SinoraEvent;
  occurrence: EventOccurrence;
  distanceKm: number;
}> {
  const cities = getAllCities();
  const origin = cities.find((c) => c.slug === citySlug);
  if (!origin) return [];
  const near = new Map(
    placesWithin(
      { slug: origin.slug, coords: origin.coordinates },
      cities.map((c) => ({ slug: c.slug, coords: c.coordinates })),
      radiusKm,
    ).map((p) => [p.slug, p.distanceKm]),
  );
  const to = new Date(from.getTime() + windowDays * 86_400_000);
  const seen = new Set<string>();
  return eventsBetween(from, to)
    .filter(({ event }) => !event.edition && near.has(event.citySlug))
    .sort((a, b) => a.occurrence.start.localeCompare(b.occurrence.start))
    .filter(({ event }) => !seen.has(event.slug) && seen.add(event.slug))
    .map((e) => ({ ...e, distanceKm: near.get(e.event.citySlug)! }));
}
