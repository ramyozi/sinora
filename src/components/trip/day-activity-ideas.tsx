"use client";

import Link from "next/link";
import { Landmark, Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { DailyDay, SavedTrip } from "@/features/travel-journal";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import type { TripActivity, TripCity } from "./build-plan";
import { useTripPlan } from "./use-trip-plan";

interface Props {
  day: DailyDay;
  trip: SavedTrip;
  activities: TripActivity[];
  cityMap: Map<string, TripCity>;
  locale: Locale;
  dict: Dictionary;
}

const SHOWN = 3;

// Idees d'activites pour la ville du jour, hors celles deja au programme.
// Les jours passes dans une meme ville se repartissent les suggestions pour
// ne pas proposer partout les trois memes.
export function DayActivityIdeas({
  day,
  trip,
  activities,
  cityMap,
  locale,
  dict,
}: Props) {
  const { days, isPlanned, addLinkedItem } = useTripPlan(trip);
  if (!day.citySlug) return null;

  const available = activities.filter(
    (a) =>
      a.citySlug === day.citySlug &&
      !isPlanned({ kind: "activity", slug: a.slug }),
  );
  if (available.length === 0) return null;

  const rank = days.filter(
    (d) => d.citySlug === day.citySlug && d.date < day.date,
  ).length;
  const start = (rank * SHOWN) % available.length;
  const ideas = [...available.slice(start), ...available.slice(0, start)].slice(
    0,
    SHOWN,
  );
  const cityName = cityMap.get(day.citySlug)?.name ?? day.citySlug;
  const a = dict.journal.trip.activities;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted text-xs font-medium">
        {fmt(a.ideas, { city: cityName })}
      </span>
      {ideas.map((act) => (
        <button
          key={act.slug}
          type="button"
          onClick={() =>
            addLinkedItem(
              day.date,
              { kind: "activity", slug: act.slug },
              act.title,
            )
          }
          className="border-accent/30 bg-accent/5 text-accent hover:bg-accent/10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors"
        >
          <Landmark className="size-3.5" />
          {act.title}
          <Plus className="size-3" />
        </button>
      ))}
      <Link
        href={`${localizedPath("/activites", locale)}?city=${encodeURIComponent(day.citySlug)}`}
        className="text-muted hover:text-foreground text-xs underline-offset-2 hover:underline"
      >
        {a.more}
      </Link>
    </div>
  );
}
