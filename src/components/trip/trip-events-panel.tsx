"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  MapPin,
  PartyPopper,
  Pin,
  Plus,
  Radar,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore, type SavedTrip } from "@/features/travel-journal";
import {
  eventsForTrip,
  type TripEventFit,
  type TripEventMatch,
} from "@/features/travel-journal/lib/trip-events";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import type { TripCity, TripEvent } from "./build-plan";
import { useTripPlan } from "./use-trip-plan";
import { useCityDistance } from "./use-city-distance";

interface Props {
  trip: SavedTrip;
  events: TripEvent[];
  cityMap: Map<string, TripCity>;
  locale: Locale;
  dict: Dictionary;
}

const FITS: TripEventFit[] = ["same-day", "nearby", "other-day", "elsewhere"];
const VISIBLE: Record<TripEventFit, number> = {
  "same-day": 12,
  nearby: 8,
  "other-day": 6,
  elsewhere: 4,
};
const FIT_TONES: Record<TripEventFit, string> = {
  "same-day": "text-emerald-600 dark:text-emerald-400",
  nearby: "text-sky-600 dark:text-sky-400",
  "other-day": "text-amber-600 dark:text-amber-400",
  elsewhere: "text-muted",
};

/** Rayons proposes, en km ; null = zone d'exploration desactivee. */
export const RADII: (number | null)[] = [null, 50, 100, 200, 300];

function dateRange(start: string, end: string, locale: Locale): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  if (start === end) return formatIsoDate(start, locale, opts);
  return `${formatIsoDate(start, locale, opts)} - ${formatIsoDate(end, locale, opts)}`;
}

function EventRow({
  match,
  trip,
  cityMap,
  locale,
  dict,
}: {
  match: TripEventMatch<TripEvent>;
  trip: SavedTrip;
  cityMap: Map<string, TripCity>;
  locale: Locale;
  dict: Dictionary;
}) {
  const e = dict.journal.trip.events;
  const togglePinnedEvent = useJournalStore((s) => s.togglePinnedEvent);
  const { isPlanned, addLinkedItem } = useTripPlan(trip);
  const { event, occurrence, presentDates, nearbyDates } = match;
  const x = dict.journal.trip.explore;
  const shortDate = (d: string) =>
    formatIsoDate(d, locale, { day: "numeric", month: "short" });
  // Jour ou l'ajouter : sur place en priorite, sinon premier jour a portee.
  const targetDate = presentDates[0] ?? nearbyDates[0] ?? null;
  const fromName = match.fromCitySlug
    ? (cityMap.get(match.fromCitySlug)?.name ?? match.fromCitySlug)
    : null;
  const ref = { kind: "event" as const, slug: event.slug };
  const planned = isPlanned(ref);
  const pinned = trip.pinnedEventSlugs.includes(event.slug);
  const cityName = cityMap.get(event.citySlug)?.name ?? event.citySlug;

  return (
    <li className="border-border bg-background flex flex-wrap items-start gap-3 rounded-lg border p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400">
        <PartyPopper className="size-4" />
      </span>
      <div className="min-w-0 flex-1 basis-52">
        <Link
          href={localizedPath(`/events/${event.slug}`, locale)}
          className="text-foreground hover:text-accent text-sm font-semibold"
        >
          {event.title}
        </Link>
        <p className="text-muted mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" />
            {cityName}
          </span>
          <span>{dateRange(occurrence.start, occurrence.end, locale)}</span>
          <span>{dict.events.categories[event.category]}</span>
        </p>
        {presentDates.length > 0 && (
          <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {fmt(e.presentOn, {
              dates: presentDates
                .map((d) =>
                  formatIsoDate(d, locale, { day: "numeric", month: "short" }),
                )
                .join(", "),
            })}
          </p>
        )}
        {presentDates.length === 0 && nearbyDates.length > 0 && (
          <p className="mt-1 text-xs font-medium text-sky-600 dark:text-sky-400">
            {match.distanceKm != null && fromName
              ? `${fmt(x.distanceFrom, { n: match.distanceKm, city: fromName })} · `
              : ""}
            {fmt(x.nearbyOn, { dates: nearbyDates.map(shortDate).join(", ") })}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => togglePinnedEvent(trip.id, event.slug)}
          aria-pressed={pinned}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
            pinned
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-border text-muted hover:text-foreground"
          }`}
        >
          <Pin className={`size-3.5 ${pinned ? "fill-current" : ""}`} />
          {pinned ? e.pinned : e.pin}
        </button>
        {targetDate &&
          (planned ? (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="size-3.5" />
              {e.inPlan}
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                addLinkedItem(
                  targetDate,
                  ref,
                  presentDates.length > 0
                    ? event.title
                    : `${event.title} (${cityName})`,
                )
              }
              className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors"
            >
              <Plus className="size-3.5" />
              {e.addToPlan}
            </button>
          ))}
      </div>
    </li>
  );
}

export function TripEventsPanel({
  trip,
  events,
  cityMap,
  locale,
  dict,
}: Props) {
  const e = dict.journal.trip.events;
  const { days, cityByDate } = useTripPlan(trip);
  const { distanceKm } = useCityDistance(cityMap);
  const setExploreRadius = useJournalStore((s) => s.setExploreRadius);
  const x = dict.journal.trip.explore;
  const [expanded, setExpanded] = useState<
    Partial<Record<TripEventFit, boolean>>
  >({});
  const hasDates = Boolean(trip.dates.start && trip.dates.end);
  // Calendrier filtre sur le voyage : dates, villes et rayon d'exploration.
  const calendarHref = (() => {
    if (!hasDates) return localizedPath("/events", locale);
    const params = new URLSearchParams({
      from: trip.dates.start!,
      to: trip.dates.end!,
      city: Array.from(new Set(trip.cities)).join(","),
    });
    if (trip.exploreRadiusKm)
      params.set("radius", String(trip.exploreRadiusKm));
    return `${localizedPath("/events", locale)}?${params.toString()}`;
  })();

  const groups = useMemo(() => {
    const window = {
      start: trip.dates.start,
      end: trip.dates.end,
      cities: trip.cities,
    };
    const matches = eventsForTrip(events, window, {
      cityByDate,
      radiusKm: trip.exploreRadiusKm,
      distanceKm,
    });
    return FITS.map((fit) => ({
      fit,
      items: matches.filter((m) => m.fit === fit),
    })).filter((g) => g.items.length > 0);
  }, [
    events,
    trip.dates.start,
    trip.dates.end,
    trip.cities,
    trip.exploreRadiusKm,
    cityByDate,
    distanceKm,
  ]);

  return (
    <section className="rounded-card border-border bg-surface space-y-4 border p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-foreground text-lg font-semibold sm:text-xl">
            {e.title}
          </h2>
          <p className="text-muted mt-1 text-sm">{e.subtitle}</p>
        </div>
        <Link
          href={calendarHref}
          className="text-accent text-sm font-medium hover:underline"
        >
          {hasDates ? e.openCalendar : e.browseAll}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted inline-flex items-center gap-1.5 text-xs font-medium">
          <Radar className="size-3.5" />
          {x.label}
        </span>
        {RADII.map((r) => {
          const active = (trip.exploreRadiusKm ?? null) === r;
          return (
            <button
              key={r ?? "off"}
              type="button"
              aria-pressed={active}
              onClick={() => setExploreRadius(trip.id, r)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-foreground hover:border-accent/40"
              }`}
            >
              {r == null ? x.off : fmt(x.km, { n: r })}
            </button>
          );
        })}
        <span className="text-muted basis-full text-xs">{x.hint}</span>
      </div>

      {!hasDates ? (
        <p className="text-muted text-sm">{e.noDates}</p>
      ) : groups.length === 0 ? (
        <p className="text-muted text-sm">{e.none}</p>
      ) : (
        <div className="space-y-5">
          {days.length === 0 && (
            <p className="text-muted text-xs">{e.noPlanHint}</p>
          )}
          {groups.map(({ fit, items }) => {
            const open = expanded[fit] ?? false;
            const visible = open ? items : items.slice(0, VISIBLE[fit]);
            const hidden = items.length - visible.length;
            return (
              <div key={fit} className="space-y-2">
                <h3
                  className={`text-xs font-semibold tracking-wide uppercase ${FIT_TONES[fit]}`}
                >
                  {e.fits[fit]} ({items.length})
                </h3>
                <ul className="space-y-2">
                  {visible.map((m) => (
                    <EventRow
                      key={`${m.event.slug}-${m.occurrence.start}`}
                      match={m}
                      trip={trip}
                      cityMap={cityMap}
                      locale={locale}
                      dict={dict}
                    />
                  ))}
                </ul>
                {(hidden > 0 || open) && items.length > VISIBLE[fit] && (
                  <button
                    type="button"
                    onClick={() => setExpanded((x) => ({ ...x, [fit]: !open }))}
                    className="text-muted hover:text-foreground inline-flex items-center gap-1 text-xs font-medium"
                  >
                    <ChevronDown
                      className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`}
                    />
                    {open ? e.showLess : fmt(e.showMore, { n: hidden })}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
