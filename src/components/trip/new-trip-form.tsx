"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarPlus, MapPin, PartyPopper, Radar, Route } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore } from "@/features/travel-journal";
import { overlapDates } from "@/features/travel-journal/lib/trip-events";
import {
  MAX_TRIP_DAYS,
  daysBetweenInclusive,
} from "@/features/travel-journal/lib/day-plan";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import { placesWithin } from "@/lib/geo";
import { tripPath } from "@/components/journal/trip-urls";
import { buildDayPlanInput, type TripCity, type TripEvent } from "./build-plan";
import { RADII } from "./trip-events-panel";
import { trackEvent } from "@/lib/analytics";

interface Props {
  cities: TripCity[];
  events: TripEvent[];
  locale: Locale;
  dict: Dictionary;
  /** Ville de base preselectionnee (lien depuis une page ville, URL). */
  initialBase?: string;
  initialRadius?: number;
}

const field =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none";

const EVENTS_SHOWN = 5;

// Creation d'un voyage centre sur une ville : ville de base, dates, rayon
// d'exploration. Apercu des villes a portee et des evenements de la zone,
// puis creation du voyage avec son programme jour par jour.
export function NewTripForm({
  cities,
  events,
  locale,
  dict,
  initialBase,
  initialRadius,
}: Props) {
  const n = dict.journal.newTrip;
  const router = useRouter();
  const saveTrip = useJournalStore((s) => s.saveTrip);
  const applyDayPlan = useJournalStore((s) => s.applyDayPlan);
  const setActiveTrip = useJournalStore((s) => s.setActiveTrip);

  const cityMap = useMemo(
    () => new Map(cities.map((c) => [c.slug, c])),
    [cities],
  );
  const [base, setBase] = useState(
    initialBase && cityMap.has(initialBase) ? initialBase : "pekin",
  );
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [radius, setRadius] = useState<number | null>(
    initialRadius && RADII.includes(initialRadius) ? initialRadius : 200,
  );
  const [customName, setCustomName] = useState<string | null>(null);

  const baseCity = cityMap.get(base);
  const name = customName ?? fmt(n.defaultName, { city: baseCity?.name ?? "" });
  const length = start && end ? daysBetweenInclusive(start, end) : null;
  const tooLong = length != null && length > MAX_TRIP_DAYS;
  const datesValid = Boolean(start && end && end >= start) && !tooLong;
  const datesError = Boolean(start && end && end < start);

  const nearby = useMemo(
    () => (baseCity && radius ? placesWithin(baseCity, cities, radius) : []),
    [baseCity, cities, radius],
  );

  // Evenements de la ville de base ou du rayon qui chevauchent les dates.
  const zoneEvents = useMemo(() => {
    if (!datesValid) return [];
    const zone = new Map<string, number>([[base, 0]]);
    for (const p of nearby) zone.set(p.slug, p.distanceKm);
    const window = { start, end };
    return events
      .filter(
        (e) => zone.has(e.citySlug) && (!e.edition || e.citySlug === base),
      )
      .flatMap((e) =>
        e.occurrences
          .filter((o) => overlapDates(o, window).length > 0)
          .map((o) => ({ event: e, occurrence: o, km: zone.get(e.citySlug)! })),
      )
      .sort(
        (a, b) =>
          a.km - b.km || a.occurrence.start.localeCompare(b.occurrence.start),
      );
  }, [events, base, nearby, start, end, datesValid]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!datesValid || !baseCity || !name.trim()) return;
    trackEvent({ name: "trip_created", props: { mode: "base" } });
    const trip = saveTrip({
      name: name.trim(),
      cities: [base],
      originSlug: base,
      destinationSlug: base,
      style: "comfort",
      profile: "solo",
      diet: [],
      interests: [],
      dates: { start, end },
      plannedBudgetCNY: null,
      pinnedEventSlugs: [],
      notes: "",
      exploreRadiusKm: radius,
    });
    applyDayPlan(trip.id, buildDayPlanInput(trip, cityMap, dict).plan);
    setActiveTrip(trip.id);
    router.push(tripPath(trip.id, locale));
  }

  const shortDate = (d: string) =>
    formatIsoDate(d, locale, { day: "numeric", month: "short" });

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <label className="text-muted block space-y-1 text-xs font-medium">
          {n.base}
          <select
            value={base}
            onChange={(e) => setBase(e.target.value)}
            className={field}
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-muted block space-y-1 text-xs font-medium">
            {n.start}
            <input
              type="date"
              required
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={field}
            />
          </label>
          <label className="text-muted block space-y-1 text-xs font-medium">
            {n.end}
            <input
              type="date"
              required
              value={end}
              min={start || undefined}
              onChange={(e) => setEnd(e.target.value)}
              className={field}
            />
          </label>
        </div>
        {(datesError || tooLong) && (
          <p className="text-accent text-xs" role="alert">
            {datesError
              ? n.invalidDates
              : fmt(dict.journal.trip.tooLong, { n: MAX_TRIP_DAYS })}
          </p>
        )}

        <fieldset>
          <legend className="text-muted mb-2 inline-flex items-center gap-1.5 text-xs font-medium">
            <Radar className="size-3.5" />
            {n.radius}
          </legend>
          <div className="flex flex-wrap gap-2">
            {RADII.map((r) => (
              <button
                key={r ?? "off"}
                type="button"
                aria-pressed={radius === r}
                onClick={() => setRadius(r)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  radius === r
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-foreground hover:border-accent/40"
                }`}
              >
                {r == null
                  ? dict.journal.trip.explore.off
                  : fmt(dict.journal.trip.explore.km, { n: r })}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="text-muted block space-y-1 text-xs font-medium">
          {n.name}
          <input
            value={name}
            onChange={(e) => setCustomName(e.target.value)}
            maxLength={80}
            className={field}
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!datesValid || !name.trim()}
            className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarPlus className="size-4" />
            {n.create}
          </button>
          <Link
            href={localizedPath("/route-planner", locale)}
            className="text-muted hover:text-foreground inline-flex items-center gap-1.5 text-sm"
          >
            <Route className="size-4" />
            {n.multiCity}
          </Link>
        </div>
      </div>

      <div className="border-border bg-background space-y-5 rounded-lg border p-4">
        <section>
          <h2 className="text-foreground inline-flex items-center gap-1.5 text-sm font-semibold">
            <MapPin className="size-4" />
            {n.nearbyTitle}
          </h2>
          {radius == null || nearby.length === 0 ? (
            <p className="text-muted mt-2 text-sm">{n.nearbyNone}</p>
          ) : (
            <ul className="mt-2 flex flex-wrap gap-2">
              {nearby.map((p) => (
                <li
                  key={p.slug}
                  className="rounded-full border border-sky-500/30 bg-sky-500/5 px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-300"
                >
                  {cityMap.get(p.slug)?.name ?? p.slug}{" "}
                  <span className="text-muted font-normal">
                    {fmt(dict.journal.trip.explore.km, { n: p.distanceKm })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {datesValid && (
          <section>
            <h2 className="text-foreground inline-flex items-center gap-1.5 text-sm font-semibold">
              <PartyPopper className="size-4" />
              {n.eventsTitle}
            </h2>
            {zoneEvents.length === 0 ? (
              <p className="text-muted mt-2 text-sm">{n.eventsNone}</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {zoneEvents
                  .slice(0, EVENTS_SHOWN)
                  .map(({ event, occurrence }) => (
                    <li key={`${event.slug}-${occurrence.start}`}>
                      <span className="text-foreground font-medium">
                        {event.title}
                      </span>
                      <span className="text-muted">
                        {" · "}
                        {cityMap.get(event.citySlug)?.name} ·{" "}
                        {shortDate(occurrence.start)}
                        {occurrence.end !== occurrence.start &&
                          ` - ${shortDate(occurrence.end)}`}
                      </span>
                    </li>
                  ))}
                {zoneEvents.length > EVENTS_SHOWN && (
                  <li className="text-muted text-xs">
                    {fmt(n.eventsMore, { n: zoneEvents.length - EVENTS_SHOWN })}
                  </li>
                )}
              </ul>
            )}
          </section>
        )}
      </div>
    </form>
  );
}
