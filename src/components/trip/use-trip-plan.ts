"use client";

import { useCallback, useMemo } from "react";
import {
  useJournalStore,
  type DailyItemRef,
  type SavedTrip,
} from "@/features/travel-journal";

// Etat derive du programme d'un voyage, partage par la liste des jours, le
// panneau d'evenements et les suggestions d'activites.
export function useTripPlan(trip: SavedTrip) {
  const allDays = useJournalStore((s) => s.days);
  const allItems = useJournalStore((s) => s.dayItems);
  const addDayItem = useJournalStore((s) => s.addDayItem);

  const days = useMemo(
    () =>
      allDays
        .filter((d) => d.tripId === trip.id)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [allDays, trip.id],
  );

  const cityByDate = useMemo(
    () =>
      new Map(
        days
          .filter((d) => d.citySlug)
          .map((d) => [d.date, d.citySlug as string]),
      ),
    [days],
  );

  // Cles "kind:slug" des elements lies deja presents dans le programme.
  const plannedRefs = useMemo(() => {
    const dayIds = new Set(days.map((d) => d.id));
    return new Set(
      allItems
        .filter((i) => i.ref && dayIds.has(i.dayId))
        .map((i) => `${i.ref!.kind}:${i.ref!.slug}`),
    );
  }, [allItems, days]);

  const isPlanned = useCallback(
    (ref: DailyItemRef) => plannedRefs.has(`${ref.kind}:${ref.slug}`),
    [plannedRefs],
  );

  /** Ajoute un element lie au jour de la date donnee. Retourne false si ce jour n'existe pas. */
  const addLinkedItem = useCallback(
    (date: string, ref: DailyItemRef, label: string) => {
      const day = days.find((d) => d.date === date);
      if (!day) return false;
      addDayItem(day.id, {
        label,
        kind: ref.kind === "event" ? "event" : "visit",
        ref,
      });
      return true;
    },
    [days, addDayItem],
  );

  return { days, allItems, cityByDate, isPlanned, addLinkedItem };
}
