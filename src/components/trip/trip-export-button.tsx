"use client";

import { CalendarArrowDown } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SavedTrip } from "@/features/travel-journal";
import { buildIcs, icsFileName } from "@/features/travel-journal/lib/ics";
import { overlapDates } from "@/features/travel-journal/lib/trip-events";
import { fmt } from "@/lib/format";
import type { TripCity, TripEvent } from "./build-plan";
import { useTripPlan } from "./use-trip-plan";

interface Props {
  trip: SavedTrip;
  events: TripEvent[];
  cityMap: Map<string, TripCity>;
  dict: Dictionary;
}

// Telecharge le programme au format .ics : un evenement par element horaire,
// une journee entiere par jour (ville du jour) et par evenement epingle.
export function TripExportButton({ trip, events, cityMap, dict }: Props) {
  const { days, allItems } = useTripPlan(trip);
  const t = dict.journal.trip;
  if (days.length === 0) return null;

  function download() {
    const nameOf = (slug: string | null) =>
      slug ? (cityMap.get(slug)?.name ?? slug) : null;
    const dayIds = new Map(days.map((d) => [d.id, d]));
    const items = allItems
      .filter((i) => dayIds.has(i.dayId))
      .map((i) => ({
        id: i.id,
        date: dayIds.get(i.dayId)!.date,
        label: i.label,
        startTime: i.startTime,
        endTime: i.endTime,
        note: i.note,
        location: nameOf(i.citySlug),
      }));
    const window = { start: trip.dates.start, end: trip.dates.end };
    const pinned = events
      .filter((e) => trip.pinnedEventSlugs.includes(e.slug))
      .flatMap((e) =>
        e.occurrences
          .filter((o) => overlapDates(o, window).length > 0)
          .map((o) => ({
            id: `${e.slug}-${o.start}`,
            start: o.start,
            end: o.end,
            title: e.title,
            location: nameOf(e.citySlug),
          })),
      );

    const ics = buildIcs({
      calendarName: trip.name,
      days: days.map((d, index) => {
        const city = nameOf(d.citySlug);
        const label = fmt(t.plan.dayLabel, { n: index + 1 });
        return { date: d.date, title: city ? `${label} · ${city}` : label };
      }),
      items,
      events: pinned,
    });

    const url = URL.createObjectURL(
      new Blob([ics], { type: "text/calendar;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = icsFileName(trip.name);
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={download}
      title={t.exportHint}
      className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors"
    >
      <CalendarArrowDown className="size-4" />
      {t.exportIcs}
    </button>
  );
}
