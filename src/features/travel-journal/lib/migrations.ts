import type { JournalState } from "../store/journal-store.types";
import type { DailyDay, DailyItem } from "../types/daily";
import type { SavedTrip } from "../types/trip";

// Numero de version du schema persiste. A bumper chaque fois qu'on modifie
// la forme des donnees sauvees, et a accompagner d'une etape de migration
// ci-dessous pour transformer l'ancien snapshot en nouvelle forme.
//
// Historique :
// - 1 : structure initiale.
// - 2 : programme jour par jour (ville du jour, jour de trajet, item lie a
//       un evenement ou une activite, heure de fin, precision libre).
// - 3 : rayon d'exploration par voyage (exploreRadiusKm).
export const JOURNAL_SCHEMA_VERSION = 3;

type Snapshot = Partial<JournalState> & Record<string, unknown>;

// v1 -> v2 : complete les jours et items avec les nouveaux champs. Les
// valeurs existantes sont conservees si elles sont deja presentes.
function toV2(state: Snapshot): Snapshot {
  const days = Array.isArray(state.days) ? state.days : [];
  const items = Array.isArray(state.dayItems) ? state.dayItems : [];
  return {
    ...state,
    days: days.map(
      (d): DailyDay => ({
        ...d,
        citySlug: d.citySlug ?? null,
        travelFrom: d.travelFrom ?? null,
      }),
    ),
    dayItems: items.map(
      (i): DailyItem => ({
        ...i,
        endTime: i.endTime ?? null,
        note: i.note ?? "",
        ref: i.ref ?? null,
      }),
    ),
  };
}

// v2 -> v3 : rayon d'exploration desactive par defaut.
function toV3(state: Snapshot): Snapshot {
  const trips = Array.isArray(state.trips) ? state.trips : [];
  return {
    ...state,
    trips: trips.map(
      (t): SavedTrip => ({ ...t, exploreRadiusKm: t.exploreRadiusKm ?? null }),
    ),
  };
}

// Migration appliquee a l'etat lu depuis localStorage ou depuis un import.
// Recoit le snapshot brut (`unknown`) et la version stockee ; applique les
// etapes une par une jusqu'a la version courante.
export function migrateJournal(
  persisted: unknown,
  fromVersion: number,
): Partial<JournalState> {
  let state: Snapshot =
    persisted && typeof persisted === "object"
      ? { ...(persisted as Snapshot) }
      : {};
  if (fromVersion < 2) state = toV2(state);
  if (fromVersion < 3) state = toV3(state);
  return state;
}
