import type { Dictionary } from "@/i18n/dictionaries";
import type { Connection } from "@/data/routes/types";
import type { SinoraEvent } from "@/data/events/types";
import { findShortestPath } from "@/data/routes/pathfinding";
import { planDays } from "@/features/travel-journal/lib/day-plan";
import type { DayPlanInput, SavedTrip } from "@/features/travel-journal";
import { fmt } from "@/lib/format";

/** Ville telle que transmise par le serveur a la page voyage. */
export interface TripCity {
  slug: string;
  name: string;
  stay: [number, number];
  coords: { lat: number; lng: number };
}

const DEFAULT_STAY: [number, number] = [2, 3];

/** Duree totale arrondie a la demi-heure, formatee sans zero inutile. */
function formatHours(connections: Connection[]): string {
  const total = connections.reduce((s, c) => s + c.durationHours, 0);
  const rounded = Math.round(total * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/**
 * Traduit le squelette jour/ville en jours prets a enregistrer : libelles
 * localises et item de transport pre-rempli pour chaque jour de trajet.
 */
export function buildDayPlanInput(
  trip: SavedTrip,
  cities: Map<string, TripCity>,
  dict: Dictionary,
): { plan: DayPlanInput[]; unplaced: string[] } {
  const p = dict.journal.trip.plan;
  const nameOf = (slug: string) => cities.get(slug)?.name ?? slug;
  const result = planDays(
    trip.cities,
    (slug) => cities.get(slug)?.stay ?? DEFAULT_STAY,
    trip.dates,
  );

  const plan: DayPlanInput[] = result.days.map((day) => {
    const items: DayPlanInput["items"] = [];
    if (day.travelFrom) {
      const path = findShortestPath(day.travelFrom, day.citySlug);
      const modes = Array.from(
        new Set((path ?? []).map((c) => dict.routePlanner.modes[c.mode])),
      );
      items.push({
        kind: "transport",
        label: fmt(p.transportLabel, {
          from: nameOf(day.travelFrom),
          to: nameOf(day.citySlug),
        }),
        note:
          path && path.length > 0
            ? fmt(p.transportNote, {
                mode: modes.join(" + "),
                hours: formatHours(path),
              })
            : p.transportUnknown,
        citySlug: day.citySlug,
      });
    }
    return {
      date: day.date,
      label: fmt(p.dayLabel, { n: day.index + 1 }),
      citySlug: day.citySlug,
      travelFrom: day.travelFrom,
      items,
    };
  });

  return { plan, unplaced: result.unplaced.map(nameOf) };
}

/** Evenement tel que transmis par le serveur a la page voyage. */
export interface TripEvent {
  slug: string;
  title: string;
  citySlug: string;
  category: SinoraEvent["category"];
  occurrences: SinoraEvent["occurrences"];
  popularityScore: number;
  /** Fête déclinée dans la ville (voir data/events/festivals.ts). */
  edition?: string;
  /** Jours de plus conseillés pour un événement majeur (priorité haute). */
  stayExtraDays?: number;
}

/** Activite suggeree, deja triee par score editorial pour sa ville. */
export interface TripActivity {
  slug: string;
  title: string;
  citySlug: string;
}
