"use client";

import { Plus, Radar } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  useJournalStore,
  type DailyDay,
  type DailyItem,
  type SavedTrip,
} from "@/features/travel-journal";
import { findShortestPath } from "@/data/routes/pathfinding";
import { fmt } from "@/lib/format";
import type { TripCity } from "./build-plan";
import { useCityDistance } from "./use-city-distance";

interface Props {
  day: DailyDay;
  items: DailyItem[];
  trip: SavedTrip;
  cityMap: Map<string, TripCity>;
  dict: Dictionary;
}

const SHOWN = 4;

// Excursions a la journee vers les villes du rayon d'exploration, avec la
// distance et le temps de trajet connu. Un clic ajoute un item de transport.
export function DayExcursions({ day, items, trip, cityMap, dict }: Props) {
  const addDayItem = useJournalStore((s) => s.addDayItem);
  const { nearbyCities } = useCityDistance(cityMap);
  if (!trip.exploreRadiusKm || !day.citySlug) return null;

  const x = dict.journal.trip.explore;
  const p = dict.journal.trip.plan;
  const taken = new Set(items.map((i) => i.label));
  const options = nearbyCities(day.citySlug, trip.exploreRadiusKm)
    .map((n) => {
      const city = cityMap.get(n.slug);
      const label = fmt(x.excursionLabel, { city: city?.name ?? n.slug });
      return { ...n, name: city?.name ?? n.slug, label };
    })
    .filter((o) => !taken.has(o.label))
    .slice(0, SHOWN);
  if (options.length === 0) return null;

  function add(slug: string, label: string, km: number) {
    const path = findShortestPath(day.citySlug!, slug);
    let note = fmt(x.km, { n: km });
    if (path && path.length > 0) {
      const hours = path.reduce((s, c) => s + c.durationHours, 0);
      const rounded = Math.round(hours * 2) / 2;
      const modes = Array.from(
        new Set(path.map((c) => dict.routePlanner.modes[c.mode])),
      ).join(" + ");
      note = `${note}, ${fmt(p.transportNote, {
        mode: modes,
        hours: Number.isInteger(rounded) ? rounded : rounded.toFixed(1),
      })}`;
    }
    addDayItem(day.id, { kind: "transport", label, note, citySlug: slug });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted inline-flex items-center gap-1 text-xs font-medium">
        <Radar className="size-3.5" />
        {x.excursions}
      </span>
      {options.map((o) => (
        <button
          key={o.slug}
          type="button"
          onClick={() => add(o.slug, o.label, o.distanceKm)}
          className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/5 px-2.5 py-1 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-500/10 dark:text-sky-300"
        >
          {o.name}
          <span className="text-muted font-normal">
            {fmt(x.km, { n: o.distanceKm })}
          </span>
          <Plus className="size-3" />
        </button>
      ))}
    </div>
  );
}
