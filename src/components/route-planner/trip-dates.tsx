"use client";

import { CalendarDays } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { TripDates } from "@/data/routes";

interface Props {
  dates: TripDates;
  onChange: (dates: TripDates) => void;
  totalDays: number | null;
  locale: Locale;
  dict: Dictionary;
  /** Dans un panneau repliable qui porte deja le titre. */
  embedded?: boolean;
}

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground transition-colors hover:border-accent/50 focus:border-accent focus:outline-none";

// Saisie des dates de voyage : depart, retour, duree auto.
export function TripDates({
  dates,
  onChange,
  totalDays,
  locale,
  dict,
  embedded = false,
}: Props) {
  const td = dict.routePlanner.dates;

  return (
    <section
      className={
        embedded ? "" : "rounded-card border-border bg-surface border p-5"
      }
    >
      {!embedded && (
        <header className="flex items-center gap-2">
          <CalendarDays className="text-accent size-4" />
          <h3 className="text-muted text-sm font-semibold tracking-wide uppercase">
            {td.title}
          </h3>
        </header>
      )}
      <p className={`text-muted text-xs ${embedded ? "" : "mt-1"}`}>
        {td.subtitle}
      </p>

      <div className="mt-4 grid gap-3">
        <label className="block">
          <span className="text-muted block text-xs font-medium">
            {td.startLabel}
          </span>
          <input
            type="date"
            className={`mt-1 ${inputClass}`}
            value={dates.start ?? ""}
            onChange={(e) =>
              onChange({ ...dates, start: e.target.value || null })
            }
            aria-label={td.startLabel}
          />
        </label>
        <label className="block">
          <span className="text-muted block text-xs font-medium">
            {td.endLabel}
          </span>
          <input
            type="date"
            className={`mt-1 ${inputClass}`}
            value={dates.end ?? ""}
            min={dates.start ?? undefined}
            onChange={(e) =>
              onChange({ ...dates, end: e.target.value || null })
            }
            aria-label={td.endLabel}
          />
        </label>
        <div className="block sm:self-end">
          <span className="text-muted block text-xs font-medium">
            {td.totalLabel}
          </span>
          <div className="border-border bg-surface-muted text-foreground mt-1 inline-flex h-10 items-center rounded-lg border px-3 text-sm font-semibold">
            {totalDays != null ? `${totalDays} ${td.daysShort}` : td.pending}
          </div>
        </div>
      </div>

      <p className="text-muted mt-3 text-xs">
        {td.locale[locale === "fr" ? "fr" : locale === "zh" ? "zh" : "en"]}
      </p>
    </section>
  );
}
