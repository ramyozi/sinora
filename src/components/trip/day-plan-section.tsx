"use client";

import { useState } from "react";
import { CalendarDays, RefreshCw, TriangleAlert } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore, type SavedTrip } from "@/features/travel-journal";
import {
  MAX_TRIP_DAYS,
  daysBetweenInclusive,
  normalizeStops,
} from "@/features/travel-journal/lib/day-plan";
import { itemsOfDay } from "@/features/travel-journal/lib/day-items";
import { fmt } from "@/lib/format";
import {
  buildDayPlanInput,
  type TripActivity,
  type TripCity,
  type TripEvent,
} from "./build-plan";
import { DayCard } from "./day-card";
import { DaySuggestions } from "./day-suggestions";
import { DayActivityIdeas } from "./day-activity-ideas";
import { DayExcursions } from "./day-excursions";
import { useTripPlan } from "./use-trip-plan";

interface Props {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
  cityMap: Map<string, TripCity>;
  events: TripEvent[];
  activities: TripActivity[];
}

export function DayPlanSection({
  trip,
  locale,
  dict,
  cityMap,
  events,
  activities,
}: Props) {
  const p = dict.journal.trip.plan;
  const { days, allItems } = useTripPlan(trip);
  const applyDayPlan = useJournalStore((s) => s.applyDayPlan);

  const [confirming, setConfirming] = useState(false);
  const [unplaced, setUnplaced] = useState<string[]>([]);

  const hasDates = Boolean(trip.dates.start && trip.dates.end);
  const { stops } = normalizeStops(trip.cities);
  const tripCities = stops
    .map((slug) => cityMap.get(slug))
    .filter((c): c is TripCity => !!c);

  const expected =
    trip.dates.start && trip.dates.end
      ? daysBetweenInclusive(trip.dates.start, trip.dates.end)
      : null;
  const outOfSync =
    (days.length > 0 &&
      (days[0].date !== trip.dates.start ||
        (expected != null && days.length !== expected))) ||
    days.some((d) => d.citySlug != null && !trip.cities.includes(d.citySlug));

  function generate() {
    // Pas de regeneration au-dela de la duree maximale : on garderait un
    // programme vide a la place de l'actuel.
    if (expected != null && expected > MAX_TRIP_DAYS) return;
    const result = buildDayPlanInput(trip, cityMap, dict);
    applyDayPlan(trip.id, result.plan);
    setUnplaced(result.unplaced);
    setConfirming(false);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-foreground text-lg font-semibold sm:text-xl">
            {p.title}
          </h2>
          <p className="text-muted mt-1 text-sm">{p.subtitle}</p>
        </div>
        {days.length > 0 && !confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors"
          >
            <RefreshCw className="size-4" />
            {p.regenerate}
          </button>
        )}
      </div>

      {confirming && (
        <div className="border-accent/40 bg-accent/5 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
          <p className="text-foreground">{p.regenerateConfirm}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-muted hover:text-foreground px-2"
            >
              {p.cancel}
            </button>
            <button
              type="button"
              onClick={generate}
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-3 py-1.5 font-semibold"
            >
              {p.confirm}
            </button>
          </div>
        </div>
      )}

      {outOfSync && (
        <p className="text-foreground flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-800 dark:text-amber-400" />
          {p.datesChanged}
        </p>
      )}

      {unplaced.length > 0 && (
        <p className="text-foreground flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-400/10 p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-800 dark:text-amber-400" />
          {fmt(p.unplaced, { cities: unplaced.join(", ") })}
        </p>
      )}

      {days.length === 0 ? (
        <div className="rounded-card border-border bg-surface border border-dashed p-6 text-center">
          {!hasDates ? (
            <p className="text-muted text-sm">{p.noDates}</p>
          ) : expected != null && expected > MAX_TRIP_DAYS ? (
            <p className="text-accent text-sm">
              {fmt(dict.journal.trip.tooLong, { n: MAX_TRIP_DAYS })}
            </p>
          ) : tripCities.length === 0 ? (
            <p className="text-muted text-sm">{p.noCities}</p>
          ) : (
            <button
              type="button"
              onClick={generate}
              className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors"
            >
              <CalendarDays className="size-4" />
              {p.generate}
            </button>
          )}
        </div>
      ) : (
        <ol className="space-y-3">
          {days.map((day, index) => (
            <li key={day.id}>
              <DayCard
                day={day}
                index={index}
                items={itemsOfDay(allItems, day.id)}
                days={days}
                tripCities={tripCities}
                cityMap={cityMap}
                locale={locale}
                dict={dict}
              >
                <DaySuggestions
                  day={day}
                  trip={trip}
                  events={events}
                  dict={dict}
                />
                <DayExcursions
                  day={day}
                  items={itemsOfDay(allItems, day.id)}
                  trip={trip}
                  cityMap={cityMap}
                  dict={dict}
                />
                <DayActivityIdeas
                  day={day}
                  trip={trip}
                  activities={activities}
                  cityMap={cityMap}
                  locale={locale}
                  dict={dict}
                />
              </DayCard>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
