"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { JOURNAL_SCHEMA_VERSION, migrateJournal } from "../lib/migrations";
import { makeId, nowIso } from "../lib/ids";
import { initialJournalState, type JournalState } from "./journal-store.types";
import type { SavedTrip, TripStatus } from "../types/trip";
import type { Note, NoteCategory } from "../types/note";
import type { DailyDay, DailyItem } from "../types/daily";
import type { TripDates } from "@/data/routes/duration";
import { insertChronologically, reindexDay } from "../lib/day-items";
import { extendStay } from "../lib/extend-stay";
import type { SharedTrip } from "../lib/share";

// Entree d'un item de programme : seuls le libelle et le type sont requis.
export type DayItemInput = Pick<DailyItem, "label" | "kind"> &
  Partial<
    Pick<DailyItem, "startTime" | "endTime" | "note" | "ref" | "citySlug">
  >;

// Jour a creer lors de la (re)generation d'un programme.
export interface DayPlanInput {
  date: string;
  label: string;
  citySlug: string | null;
  travelFrom: string | null;
  items: DayItemInput[];
}

// Actions exposees par le store. On distingue les operations PR1 (notes +
// trips squelette) des futures : les autres entites (expenses, checklists,
// memories, favoris, planner) recevront leurs actions dans leur PR dediee
// pour garder ce fichier digeste et chaque PR autonome.
export interface JournalActions {
  // --- Trips ---
  saveTrip: (
    trip: Omit<
      SavedTrip,
      "id" | "createdAt" | "updatedAt" | "status" | "exploreRadiusKm"
    > & {
      status?: TripStatus;
      exploreRadiusKm?: number | null;
    },
  ) => SavedTrip;
  renameTrip: (id: string, name: string) => void;
  /** Met a jour les champs d'un voyage existant (reprise depuis le planner). */
  updateTrip: (
    id: string,
    patch: Partial<Omit<SavedTrip, "id" | "createdAt" | "updatedAt">>,
  ) => void;
  duplicateTrip: (id: string) => SavedTrip | null;
  archiveTrip: (id: string) => void;
  unarchiveTrip: (id: string) => void;
  removeTrip: (id: string) => void;
  setActiveTrip: (id: string | null) => void;
  updateTripDates: (id: string, dates: TripDates) => void;
  setTripStatus: (id: string, status: TripStatus) => void;
  togglePinnedEvent: (id: string, eventSlug: string) => void;
  /** Rayon d'exploration en km, null pour desactiver. */
  setExploreRadius: (id: string, radiusKm: number | null) => void;

  // --- Programme jour par jour ---
  /** Remplace le programme du voyage par les jours fournis. */
  applyDayPlan: (tripId: string, plan: DayPlanInput[]) => void;
  clearDayPlan: (tripId: string) => void;
  /** Importe un voyage reçu par lien, sous de nouveaux identifiants. */
  importSharedTrip: (shared: SharedTrip) => SavedTrip;
  /** Ajoute un jour dans la même ville après `afterDate` et décale la suite. */
  extendStay: (
    tripId: string,
    afterDate: string,
    dayLabel: (n: number) => string,
  ) => void;
  updateDay: (
    dayId: string,
    patch: Partial<Pick<DailyDay, "label" | "body" | "citySlug">>,
  ) => void;
  addDayItem: (dayId: string, input: DayItemInput) => DailyItem | null;
  updateDayItem: (
    itemId: string,
    patch: Partial<
      Pick<DailyItem, "label" | "kind" | "startTime" | "endTime" | "note">
    >,
  ) => void;
  removeDayItem: (itemId: string) => void;
  /** Deplace un item d'un cran dans sa journee (-1 vers le haut, 1 vers le bas). */
  moveDayItem: (itemId: string, direction: -1 | 1) => void;
  /** Deplace un item vers une autre journee du meme voyage. */
  moveItemToDay: (itemId: string, dayId: string) => void;

  // --- Notes ---
  addNote: (
    input: Omit<Note, "id" | "createdAt" | "updatedAt"> & {
      category?: NoteCategory;
    },
  ) => Note;
  updateNote: (
    id: string,
    patch: Partial<Pick<Note, "body" | "category" | "tags" | "tripId">>,
  ) => void;
  removeNote: (id: string) => void;

  // --- Maintenance ---
  /** Remplace integralement l'etat persiste (utilise par l'import JSON). */
  hydrateFromImport: (snapshot: Partial<JournalState>) => void;
  /** Vide tout le carnet. UI doit confirmer avant d'appeler. */
  resetJournal: () => void;
}

export type JournalStore = JournalState & JournalActions;

function buildItem(
  day: DailyDay,
  input: DayItemInput,
  order: number,
  now: string,
): DailyItem {
  return {
    id: makeId("item"),
    dayId: day.id,
    label: input.label,
    kind: input.kind,
    startTime: input.startTime ?? null,
    endTime: input.endTime ?? null,
    note: input.note ?? "",
    ref: input.ref ?? null,
    citySlug: input.citySlug ?? day.citySlug,
    order,
    createdAt: now,
    updatedAt: now,
  };
}

// Cle localStorage : suffixe "v1" pour reperer le schema actuel. Si on bump
// la version majeure plus tard, on incremente cette cle pour repartir d'un
// snapshot propre quand la migration n'est pas suffisante.
const STORAGE_KEY = "sinora.journal.v1";

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      ...initialJournalState,

      // --- Trips ---
      saveTrip: (input) => {
        const now = nowIso();
        const trip: SavedTrip = {
          id: makeId("trip"),
          createdAt: now,
          updatedAt: now,
          ...input,
          status: input.status ?? "planning",
          exploreRadiusKm: input.exploreRadiusKm ?? null,
        };
        set((state) => ({
          trips: [...state.trips, trip],
          activeTripId: state.activeTripId ?? trip.id,
        }));
        return trip;
      },

      renameTrip: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id ? { ...t, name: trimmed, updatedAt: nowIso() } : t,
          ),
        }));
      },

      updateTrip: (id, patch) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: nowIso() } : t,
          ),
        }));
      },

      importSharedTrip: ({ trip, days, items }) => {
        const now = nowIso();
        const copy: SavedTrip = {
          ...trip,
          id: makeId("trip"),
          status: "planning",
          createdAt: now,
          updatedAt: now,
        };
        const dayIds = new Map(days.map((d) => [d.id, makeId("day")]));
        set((state) => ({
          trips: [...state.trips, copy],
          days: [
            ...state.days,
            ...days.map((d) => ({
              ...d,
              id: dayIds.get(d.id)!,
              tripId: copy.id,
              createdAt: now,
              updatedAt: now,
            })),
          ],
          dayItems: [
            ...state.dayItems,
            ...items.map((i) => ({
              ...i,
              id: makeId("item"),
              dayId: dayIds.get(i.dayId)!,
              createdAt: now,
              updatedAt: now,
            })),
          ],
          activeTripId: state.activeTripId ?? copy.id,
        }));
        return copy;
      },

      duplicateTrip: (id) => {
        const source = get().trips.find((t) => t.id === id);
        if (!source) return null;
        const now = nowIso();
        const copy: SavedTrip = {
          ...source,
          id: makeId("trip"),
          name: `${source.name} (copie)`,
          status: "planning",
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ trips: [...state.trips, copy] }));
        return copy;
      },

      archiveTrip: (id) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id ? { ...t, status: "archived", updatedAt: nowIso() } : t,
          ),
        }));
      },

      unarchiveTrip: (id) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id ? { ...t, status: "planning", updatedAt: nowIso() } : t,
          ),
        }));
      },

      removeTrip: (id) => {
        set((state) => ({
          trips: state.trips.filter((t) => t.id !== id),
          notes: state.notes.filter((n) => n.tripId !== id),
          expenses: state.expenses.filter((e) => e.tripId !== id),
          categoryBudgets: Object.fromEntries(
            Object.entries(state.categoryBudgets).filter(([k]) => k !== id),
          ),
          checklists: state.checklists.filter((c) => c.tripId !== id),
          favorites: state.favorites.filter((f) => f.tripId !== id),
          memories: state.memories.filter((m) => m.tripId !== id),
          days: state.days.filter((d) => d.tripId !== id),
          dayItems: state.dayItems.filter((di) => {
            const day = state.days.find((d) => d.id === di.dayId);
            return day ? day.tripId !== id : true;
          }),
          activeTripId: state.activeTripId === id ? null : state.activeTripId,
        }));
      },

      setActiveTrip: (id) => set({ activeTripId: id }),

      updateTripDates: (id, dates) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id
              ? { ...t, dates: { ...dates }, updatedAt: nowIso() }
              : t,
          ),
        }));
      },

      setTripStatus: (id, status) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id ? { ...t, status, updatedAt: nowIso() } : t,
          ),
        }));
      },

      togglePinnedEvent: (id, eventSlug) => {
        set((state) => ({
          trips: state.trips.map((t) => {
            if (t.id !== id) return t;
            const pinned = t.pinnedEventSlugs.includes(eventSlug)
              ? t.pinnedEventSlugs.filter((s) => s !== eventSlug)
              : [...t.pinnedEventSlugs, eventSlug];
            return { ...t, pinnedEventSlugs: pinned, updatedAt: nowIso() };
          }),
        }));
      },

      setExploreRadius: (id, radiusKm) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === id
              ? { ...t, exploreRadiusKm: radiusKm, updatedAt: nowIso() }
              : t,
          ),
        }));
      },

      // --- Programme jour par jour ---
      applyDayPlan: (tripId, plan) => {
        const now = nowIso();
        const days: DailyDay[] = [];
        const items: DailyItem[] = [];
        for (const input of plan) {
          const day: DailyDay = {
            id: makeId("day"),
            tripId,
            date: input.date,
            label: input.label,
            citySlug: input.citySlug,
            travelFrom: input.travelFrom,
            body: "",
            createdAt: now,
            updatedAt: now,
          };
          days.push(day);
          input.items.forEach((item, order) => {
            items.push(buildItem(day, item, order, now));
          });
        }
        set((state) => {
          const oldDayIds = new Set(
            state.days.filter((d) => d.tripId === tripId).map((d) => d.id),
          );
          return {
            days: [...state.days.filter((d) => d.tripId !== tripId), ...days],
            dayItems: [
              ...state.dayItems.filter((i) => !oldDayIds.has(i.dayId)),
              ...items,
            ],
          };
        });
      },

      clearDayPlan: (tripId) => {
        set((state) => {
          const dayIds = new Set(
            state.days.filter((d) => d.tripId === tripId).map((d) => d.id),
          );
          return {
            days: state.days.filter((d) => d.tripId !== tripId),
            dayItems: state.dayItems.filter((i) => !dayIds.has(i.dayId)),
          };
        });
      },

      extendStay: (tripId, afterDate, dayLabel) => {
        const now = nowIso();
        set((state) => {
          const own = state.days.filter((d) => d.tripId === tripId);
          const result = extendStay(own, afterDate, dayLabel, (d) => ({
            ...d,
            id: makeId("day"),
            createdAt: now,
            updatedAt: now,
          }));
          if (!result) return state;
          return {
            days: [
              ...state.days.filter((d) => d.tripId !== tripId),
              ...result.days,
            ],
            trips: state.trips.map((t) =>
              t.id === tripId && t.dates.end && t.dates.end < result.lastDate
                ? {
                    ...t,
                    dates: { ...t.dates, end: result.lastDate },
                    updatedAt: now,
                  }
                : t,
            ),
          };
        });
      },

      updateDay: (dayId, patch) => {
        set((state) => ({
          days: state.days.map((d) =>
            d.id === dayId ? { ...d, ...patch, updatedAt: nowIso() } : d,
          ),
        }));
      },

      addDayItem: (dayId, input) => {
        const day = get().days.find((d) => d.id === dayId);
        if (!day || !input.label.trim()) return null;
        const item = buildItem(
          day,
          { ...input, label: input.label.trim() },
          0,
          nowIso(),
        );
        set((state) => ({
          dayItems: insertChronologically(state.dayItems, item),
        }));
        return item;
      },

      updateDayItem: (itemId, patch) => {
        const current = get().dayItems.find((i) => i.id === itemId);
        if (!current) return;
        const updated: DailyItem = {
          ...current,
          ...patch,
          label:
            patch.label !== undefined
              ? patch.label.trim() || current.label
              : current.label,
          updatedAt: nowIso(),
        };
        set((state) => {
          const others = state.dayItems.filter((i) => i.id !== itemId);
          // Un changement d'heure replace l'item a sa place chronologique.
          if (
            patch.startTime !== undefined &&
            patch.startTime !== current.startTime
          ) {
            return { dayItems: insertChronologically(others, updated) };
          }
          return {
            dayItems: state.dayItems.map((i) =>
              i.id === itemId ? updated : i,
            ),
          };
        });
      },

      removeDayItem: (itemId) => {
        set((state) => {
          const item = state.dayItems.find((i) => i.id === itemId);
          if (!item) return {};
          return {
            dayItems: reindexDay(
              state.dayItems.filter((i) => i.id !== itemId),
              item.dayId,
            ),
          };
        });
      },

      moveDayItem: (itemId, direction) => {
        set((state) => {
          const item = state.dayItems.find((i) => i.id === itemId);
          if (!item) return {};
          const siblings = state.dayItems
            .filter((i) => i.dayId === item.dayId)
            .sort((a, b) => a.order - b.order);
          const from = siblings.findIndex((i) => i.id === itemId);
          const to = from + direction;
          if (to < 0 || to >= siblings.length) return {};
          const reordered = [...siblings];
          [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
          const orderById = new Map(reordered.map((i, idx) => [i.id, idx]));
          return {
            dayItems: state.dayItems.map((i) =>
              orderById.has(i.id) ? { ...i, order: orderById.get(i.id)! } : i,
            ),
          };
        });
      },

      moveItemToDay: (itemId, dayId) => {
        set((state) => {
          const item = state.dayItems.find((i) => i.id === itemId);
          const target = state.days.find((d) => d.id === dayId);
          if (!item || !target || item.dayId === dayId) return {};
          const source = state.days.find((d) => d.id === item.dayId);
          if (!source || source.tripId !== target.tripId) return {};
          const moved: DailyItem = {
            ...item,
            dayId,
            citySlug: target.citySlug,
            updatedAt: nowIso(),
          };
          const rest = reindexDay(
            state.dayItems.filter((i) => i.id !== itemId),
            item.dayId,
          );
          return { dayItems: insertChronologically(rest, moved) };
        });
      },

      // --- Notes ---
      addNote: (input) => {
        const now = nowIso();
        const note: Note = {
          id: makeId("note"),
          createdAt: now,
          updatedAt: now,
          category: input.category ?? "thought",
          body: input.body,
          tripId: input.tripId,
          tags: input.tags ?? [],
        };
        set((state) => ({ notes: [note, ...state.notes] }));
        return note;
      },

      updateNote: (id, patch) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: nowIso() } : n,
          ),
        }));
      },

      removeNote: (id) => {
        set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }));
      },

      // --- Maintenance ---
      hydrateFromImport: (snapshot) => {
        set({
          ...initialJournalState,
          ...snapshot,
          lastImportAt: nowIso(),
        });
      },

      resetJournal: () => {
        set({ ...initialJournalState });
      },
    }),
    {
      name: STORAGE_KEY,
      version: JOURNAL_SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, fromVersion) =>
        migrateJournal(persisted, fromVersion) as JournalStore,
      // On ne persiste que les donnees, pas les actions (Zustand stripe deja
      // les fonctions, mais on garde le partialize explicite pour pouvoir
      // exclure plus tard d'eventuels champs ephemeres).
      partialize: (state) => ({
        trips: state.trips,
        notes: state.notes,
        expenses: state.expenses,
        categoryBudgets: state.categoryBudgets,
        checklists: state.checklists,
        favorites: state.favorites,
        memories: state.memories,
        days: state.days,
        dayItems: state.dayItems,
        activeTripId: state.activeTripId,
        lastImportAt: state.lastImportAt,
      }),
    },
  ),
);
