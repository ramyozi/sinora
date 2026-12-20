"use client";

import { useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt, localTodayIso, type TripPhase } from "@/lib/format";

// La date du jour ne doit pas etre lue pendant le rendu serveur : on la
// recupere cote client uniquement pour eviter un ecart d'hydratation.
const noop = () => () => {};
export function useToday(): string | null {
  return useSyncExternalStore(noop, localTodayIso, () => null);
}

export function phaseLabel(phase: TripPhase, dict: Dictionary): string | null {
  const c = dict.journal.trip.countdown;
  switch (phase.kind) {
    case "future":
      if (phase.daysLeft === 1) return c.tomorrow;
      return fmt(c.future, { n: phase.daysLeft });
    case "ongoing":
      return phase.day === 1 && phase.total > 1
        ? c.today
        : fmt(c.ongoing, phase);
    case "past":
      return c.past;
    default:
      return null;
  }
}
