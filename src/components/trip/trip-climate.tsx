"use client";

import { CloudRain, Snowflake, Sun, ThermometerSun } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SavedTrip } from "@/features/travel-journal/types/trip";
import {
  climateOf,
  monthsBetween,
  type MonthClimate,
} from "@/data/cities/climate";
import type { TripCity } from "./build-plan";

/** Seuils des conseils : froid, chaleur, pluie fréquente. */
export const COLD_TMIN = 5;
export const HOT_TMAX = 30;
export const RAINY_DAYS = 12;

export type ClimateHint = "cold" | "hot" | "rainy";

export function climateHints(months: MonthClimate[]): ClimateHint[] {
  const hints: ClimateHint[] = [];
  if (months.some((m) => m.tmin <= COLD_TMIN)) hints.push("cold");
  if (months.some((m) => m.tmax >= HOT_TMAX)) hints.push("hot");
  if (months.some((m) => m.rainDays >= RAINY_DAYS)) hints.push("rainy");
  return hints;
}

const hintIcon = { cold: Snowflake, hot: ThermometerSun, rainy: CloudRain };

// Climat attendu pendant le voyage, ville par ville, à partir des normales.
export function TripClimate({
  trip,
  cityMap,
  locale,
  dict,
}: {
  trip: SavedTrip;
  cityMap: Map<string, TripCity>;
  locale: Locale;
  dict: Dictionary;
}) {
  const { start, end } = trip.dates;
  if (!start || !end) return null;
  const t = dict.journal.trip.climate;
  const months = monthsBetween(start, end);
  const slugs = [...new Set(trip.cities)].filter((s) => climateOf(s));
  if (slugs.length === 0) return null;

  const monthName = (i: number) =>
    new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2027, i, 1)),
    );
  const all = slugs.flatMap((s) => months.map((m) => climateOf(s)![m]!));
  const hints = climateHints(all);

  return (
    <section
      aria-labelledby="trip-climate-title"
      className="rounded-card border-border bg-surface border p-5 sm:p-6"
    >
      <h2
        id="trip-climate-title"
        className="text-foreground flex items-center gap-2 text-lg font-semibold"
      >
        <Sun className="text-accent size-5" aria-hidden />
        {t.title}
      </h2>
      <p className="text-muted mt-1 text-sm">{t.subtitle}</p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {slugs.map((slug) => (
          <li key={slug} className="bg-surface-muted rounded-xl px-4 py-3">
            <div className="text-foreground font-medium">
              {cityMap.get(slug)?.name ?? slug}
            </div>
            <ul className="mt-1 space-y-0.5">
              {months.map((m) => {
                const c = climateOf(slug)![m]!;
                return (
                  <li key={m} className="text-muted text-sm tabular-nums">
                    {t.line
                      .replace("{month}", monthName(m))
                      .replace("{min}", String(Math.round(c.tmin)))
                      .replace("{max}", String(Math.round(c.tmax)))
                      .replace("{days}", String(c.rainDays))}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      {hints.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {hints.map((hint) => {
            const Icon = hintIcon[hint];
            return (
              <li
                key={hint}
                className="border-border text-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm"
              >
                <Icon className="text-accent size-4" aria-hidden />
                {t.hints[hint]}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
