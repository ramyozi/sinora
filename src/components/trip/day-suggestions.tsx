"use client";

import { PartyPopper, Plus } from "lucide-react";
import type { DailyDay, SavedTrip } from "@/features/travel-journal";
import type { Dictionary } from "@/i18n/dictionaries";
import { eventsOnDay } from "@/features/travel-journal/lib/trip-events";
import type { TripEvent } from "./build-plan";
import { useTripPlan } from "./use-trip-plan";

interface Props {
  day: DailyDay;
  trip: SavedTrip;
  events: TripEvent[];
  dict: Dictionary;
}

// Evenements qui ont lieu dans la ville du jour, a cette date, et qui ne
// sont pas encore au programme : un clic les ajoute a la journee.
export function DaySuggestions({ day, trip, events, dict }: Props) {
  const { isPlanned, addLinkedItem } = useTripPlan(trip);
  if (!day.citySlug) return null;
  const suggestions = eventsOnDay(events, day.date, day.citySlug).filter(
    (e) => !isPlanned({ kind: "event", slug: e.slug }),
  );
  if (suggestions.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted text-xs font-medium">
        {dict.journal.trip.events.onThisDay}
      </span>
      {suggestions.map((e) => (
        <button
          key={e.slug}
          type="button"
          onClick={() =>
            addLinkedItem(day.date, { kind: "event", slug: e.slug }, e.title)
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/5 px-2.5 py-1 text-xs font-medium text-fuchsia-700 transition-colors hover:bg-fuchsia-500/10 dark:text-fuchsia-300"
        >
          <PartyPopper className="size-3.5" />
          {e.title}
          <Plus className="size-3" />
        </button>
      ))}
    </div>
  );
}
