"use client";

import type { CityRegion } from "@/data/cities";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore, type SavedTrip } from "@/features/travel-journal";
import { normalizeStops } from "@/features/travel-journal/lib/day-plan";
import { fmt } from "@/lib/format";
import type { TripCity } from "@/components/trip/build-plan";
import { regionClass } from "../ui/primitives";
import { tripStages } from "./stages";

function shortDate(iso: string, locale: Locale): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Frise des étapes d'un voyage, une couleur de région par ville. */
export function TripStages({
  trip,
  locale,
  dict,
  cityMap,
  regions,
}: {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
  cityMap: Map<string, TripCity>;
  regions: Record<string, CityRegion>;
}) {
  const t = dict.beta.trip;
  const allDays = useJournalStore((s) => s.days);
  const days = allDays.filter((d) => d.tripId === trip.id);
  const stages = tripStages(days, normalizeStops(trip.cities).stops);
  if (stages.length === 0) return null;

  return (
    <section aria-labelledby="trip-stages" className="s-card p-4 lg:p-5">
      <h2 id="trip-stages" className="s-h2">
        {t.stages}
      </h2>
      <ol className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {stages.map((s, i) => {
          const region = regions[s.slug];
          return (
            <li
              key={`${s.slug}-${i}`}
              className="min-w-28 shrink-0"
              style={{ flexGrow: Math.max(s.days, 1), flexBasis: 0 }}
            >
              <div
                aria-hidden
                className={`h-1.5 rounded-full ${region ? regionClass(region) : "bg-[var(--s-bd)]"}`}
              />
              <p className="mt-2 text-sm font-semibold">
                {cityMap.get(s.slug)?.name ?? s.slug}
              </p>
              {s.start && s.end ? (
                <p className="s-sm text-[var(--s-mut)]">
                  {s.start === s.end
                    ? shortDate(s.start, locale)
                    : `${shortDate(s.start, locale)} - ${shortDate(s.end, locale)}`}
                  <br />
                  {s.days === 1 ? t.dayOne : fmt(t.dayMany, { n: s.days })}
                </p>
              ) : (
                <p className="s-sm text-[var(--s-mut)]">{t.noDates}</p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
