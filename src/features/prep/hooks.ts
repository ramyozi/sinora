"use client";

import { useSyncExternalStore } from "react";
import { usePrepStore } from "./store";
import { useJournalStore } from "@/features/travel-journal/store/journal-store";
import { useJournalHydrated } from "@/features/travel-journal/hooks/use-journal-hydrated";
import { pickNextTrip } from "@/features/travel-journal/lib/next-trip";
import type { SavedTrip } from "@/features/travel-journal/types/trip";

function subscribe(callback: () => void): () => void {
  return usePrepStore.persist.onFinishHydration(callback);
}

/** Vrai une fois les cases cochées relues depuis l'appareil. */
export function usePrepHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => usePrepStore.persist.hasHydrated(),
    () => false,
  );
}

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

/** Voyage en cours ou prochain départ du carnet, une fois celui-ci relu. */
export function useNextTrip(): { trip: SavedTrip | null; today: string } {
  const hydrated = useJournalHydrated();
  const trips = useJournalStore((s) => s.trips);
  const today = hydrated ? todayIso() : "";
  return {
    trip: hydrated ? pickNextTrip(trips, today) : null,
    today,
  };
}
