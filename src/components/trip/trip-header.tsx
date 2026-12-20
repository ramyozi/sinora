"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CalendarDays, MapPin, Route } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  useJournalStore,
  type SavedTrip,
  type TripStatus,
} from "@/features/travel-journal";
import {
  normalizeStops,
  daysBetweenInclusive,
} from "@/features/travel-journal/lib/day-plan";
import { fmt, localTodayIso, tripPhase, type TripPhase } from "@/lib/format";
import { buildResumeUrl } from "@/components/journal/trip-urls";
import type { TripCity } from "./build-plan";

const STATUSES: TripStatus[] = ["planning", "ongoing", "completed", "archived"];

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

interface Props {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
  cityMap: Map<string, TripCity>;
}

export function TripHeader({ trip, locale, dict, cityMap }: Props) {
  const t = dict.journal.trip;
  const updateTripDates = useJournalStore((s) => s.updateTripDates);
  const setTripStatus = useJournalStore((s) => s.setTripStatus);
  const today = useToday();

  const [start, setStart] = useState(trip.dates.start ?? "");
  const [end, setEnd] = useState(trip.dates.end ?? "");
  const dirty =
    start !== (trip.dates.start ?? "") || end !== (trip.dates.end ?? "");
  const valid = !start || !end || end >= start;

  const { stops, loop } = normalizeStops(trip.cities);
  const chain = [...stops, ...(loop ? [stops[0]] : [])]
    .map((slug) => cityMap.get(slug)?.name ?? slug)
    .join(" - ");
  const total =
    trip.dates.start && trip.dates.end
      ? daysBetweenInclusive(trip.dates.start, trip.dates.end)
      : null;
  const phase = today ? phaseLabel(tripPhase(trip.dates, today), dict) : null;

  return (
    <header className="rounded-card border-border bg-surface relative overflow-hidden border p-5 sm:p-7">
      <div
        aria-hidden
        className="bg-accent/10 pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full blur-3xl"
      />
      <div className="relative space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center">
            <span className="sr-only">{t.status}</span>
            <select
              value={trip.status}
              onChange={(e) =>
                setTripStatus(trip.id, e.target.value as TripStatus)
              }
              className="border-accent/30 bg-accent/10 text-accent h-8 rounded-full border px-3 text-xs font-semibold focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {dict.journal.tripStatuses[s]}
                </option>
              ))}
            </select>
          </label>
          {phase && (
            <span className="border-border bg-background text-foreground inline-flex h-8 items-center rounded-full border px-3 text-xs font-medium">
              {phase}
            </span>
          )}
          {total != null && (
            <span className="border-border bg-background text-muted inline-flex h-8 items-center rounded-full border px-3 text-xs">
              {fmt(t.daysCount, { n: total })}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {trip.name}
          </h1>
          {chain && (
            <p className="text-muted mt-2 flex items-start gap-1.5 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>{chain}</span>
            </p>
          )}
        </div>

        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!dirty || !valid) return;
            updateTripDates(trip.id, {
              start: start || null,
              end: end || null,
            });
          }}
        >
          <label className="text-muted flex flex-col gap-1 text-xs">
            {t.start}
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="border-border bg-background text-foreground focus:border-accent h-10 rounded-lg border px-3 text-sm focus:outline-none"
            />
          </label>
          <label className="text-muted flex flex-col gap-1 text-xs">
            {t.end}
            <input
              type="date"
              value={end}
              min={start || undefined}
              onChange={(e) => setEnd(e.target.value)}
              className="border-border bg-background text-foreground focus:border-accent h-10 rounded-lg border px-3 text-sm focus:outline-none"
            />
          </label>
          {dirty && (
            <button
              type="submit"
              disabled={!valid}
              className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <CalendarDays className="size-4" />
              {t.saveDates}
            </button>
          )}
          <Link
            href={buildResumeUrl(trip, locale)}
            className="border-border text-foreground hover:border-accent/40 hover:text-accent ml-auto inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors"
          >
            <Route className="size-4" />
            {t.resumePlanner}
          </Link>
        </form>
      </div>
    </header>
  );
}
