"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, CalendarDays, MapPin, Pin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore } from "@/features/travel-journal";
import { pickNextTrip } from "@/features/travel-journal/lib/next-trip";
import { itemsOfDay } from "@/features/travel-journal/lib/day-items";
import { normalizeStops } from "@/features/travel-journal/lib/day-plan";
import { fmt, formatIsoDate, tripPhase } from "@/lib/format";
import { phaseLabel, useToday } from "@/components/trip/trip-phase";
import { KIND_ICONS } from "@/components/trip/item-kinds";
import { tripPath } from "./trip-urls";

interface Props {
  locale: Locale;
  dict: Dictionary;
  cityNames: Map<string, string>;
}

// Carte en tete du carnet : le voyage en cours ou le prochain depart, avec
// le programme du jour (ou du premier jour) pour savoir tout de suite ce
// qui est prevu.
export function NextTripCard({ locale, dict, cityNames }: Props) {
  const today = useToday();
  const trips = useJournalStore((s) => s.trips);
  const allDays = useJournalStore((s) => s.days);
  const allItems = useJournalStore((s) => s.dayItems);
  const n = dict.journal.nextTrip;

  const trip = useMemo(
    () => (today ? pickNextTrip(trips, today) : null),
    [trips, today],
  );
  if (!trip || !today) return null;

  const phase = tripPhase(trip.dates, today);
  const days = allDays
    .filter((d) => d.tripId === trip.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const focusDay =
    phase.kind === "ongoing" ? days.find((d) => d.date === today) : days[0];
  const focusItems = focusDay ? itemsOfDay(allItems, focusDay.id) : [];
  const dayIds = new Set(days.map((d) => d.id));
  const plannedCount = allItems.filter((i) => dayIds.has(i.dayId)).length;
  const { stops } = normalizeStops(trip.cities);
  const cities = stops.map((s) => cityNames.get(s) ?? s).join(" - ");
  const dateOpts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
  };

  return (
    <section className="rounded-card border-accent/30 bg-surface relative overflow-hidden border p-5 sm:p-6">
      <div
        aria-hidden
        className="bg-accent/10 pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full blur-3xl"
      />
      <div className="relative grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-2">
          <p className="text-accent text-xs font-semibold tracking-wide uppercase">
            {phase.kind === "ongoing" ? n.ongoing : n.upcoming}
          </p>
          <h2 className="text-foreground text-xl font-semibold sm:text-2xl">
            {trip.name}
          </h2>
          <p className="text-foreground text-sm font-medium">
            {phaseLabel(phase, dict)}
          </p>
          <div className="text-muted space-y-1 text-xs">
            {trip.dates.start && trip.dates.end && (
              <p className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                {formatIsoDate(trip.dates.start, locale, dateOpts)} -{" "}
                {formatIsoDate(trip.dates.end, locale, dateOpts)}
              </p>
            )}
            {cities && (
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {cities}
              </p>
            )}
            <p className="flex flex-wrap gap-x-3">
              {days.length > 0 && (
                <span>
                  {plannedCount === 1
                    ? n.plannedOne
                    : fmt(n.planned, { n: plannedCount })}
                </span>
              )}
              {trip.pinnedEventSlugs.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Pin className="size-3" />
                  {trip.pinnedEventSlugs.length === 1
                    ? n.pinnedEventsOne
                    : fmt(n.pinnedEvents, { n: trip.pinnedEventSlugs.length })}
                </span>
              )}
            </p>
          </div>
          <Link
            href={tripPath(trip.id, locale)}
            className="bg-accent text-accent-foreground hover:bg-accent/90 mt-2 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
          >
            {n.open}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="border-border bg-background rounded-lg border p-4">
          {!focusDay ? (
            <p className="text-muted text-sm">{n.noPlan}</p>
          ) : (
            <>
              <p className="text-muted text-xs font-semibold tracking-wide uppercase">
                {phase.kind === "ongoing" ? n.today : n.firstDay}
                {" · "}
                <span className="normal-case">
                  {formatIsoDate(focusDay.date, locale, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </span>
              </p>
              {focusItems.length === 0 ? (
                <p className="text-muted mt-2 text-sm">{n.nothingPlanned}</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {focusItems.slice(0, 5).map((item) => {
                    const Icon = KIND_ICONS[item.kind];
                    return (
                      <li
                        key={item.id}
                        className="flex items-start gap-2 text-sm"
                      >
                        <Icon className="text-muted mt-0.5 size-4 shrink-0" />
                        {item.startTime && (
                          <span className="text-accent font-semibold tabular-nums">
                            {item.startTime}
                          </span>
                        )}
                        <span className="text-foreground">{item.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
