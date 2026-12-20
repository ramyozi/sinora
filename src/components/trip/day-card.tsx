"use client";

import { useState } from "react";
import { MapPin, NotebookPen, Plus, TrainFront } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  useJournalStore,
  type DailyDay,
  type DailyItem,
} from "@/features/travel-journal";
import { fmt, formatIsoDate } from "@/lib/format";
import type { TripCity } from "./build-plan";
import { DayItemForm } from "./day-item-form";
import { DayItemRow } from "./day-item-row";

interface Props {
  day: DailyDay;
  index: number;
  items: DailyItem[];
  days: DailyDay[];
  tripCities: TripCity[];
  cityMap: Map<string, TripCity>;
  locale: Locale;
  dict: Dictionary;
  /** Contenu additionnel en bas de carte (suggestions d'evenements, d'activites). */
  children?: React.ReactNode;
}

export function DayCard({
  day,
  index,
  items,
  days,
  tripCities,
  cityMap,
  locale,
  dict,
  children,
}: Props) {
  const p = dict.journal.trip.plan;
  const updateDay = useJournalStore((s) => s.updateDay);
  const addDayItem = useJournalStore((s) => s.addDayItem);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState(day.body);
  const [noteOpen, setNoteOpen] = useState(Boolean(day.body));

  const cityName = day.citySlug
    ? (cityMap.get(day.citySlug)?.name ?? day.citySlug)
    : null;
  const fromName = day.travelFrom
    ? (cityMap.get(day.travelFrom)?.name ?? day.travelFrom)
    : null;
  // La ville du jour reste selectionnable meme si elle a quitte l'itineraire.
  const options =
    day.citySlug && !tripCities.some((c) => c.slug === day.citySlug)
      ? [
          ...tripCities,
          {
            slug: day.citySlug,
            name: cityName ?? day.citySlug,
            stay: [1, 1] as [number, number],
          },
        ]
      : tripCities;

  return (
    <article className="rounded-card border-border bg-surface border">
      <header className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-baseline gap-2">
          <span className="text-accent text-xs font-semibold tracking-wide uppercase">
            {fmt(p.dayLabel, { n: index + 1 })}
          </span>
          <h3 className="text-foreground text-sm font-semibold first-letter:uppercase">
            {formatIsoDate(day.date, locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {fromName && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-400">
              <TrainFront className="size-3" />
              {fmt(p.travelDay, { city: fromName })}
            </span>
          )}
          <label className="text-muted inline-flex items-center gap-1 text-xs">
            <MapPin className="size-3.5" />
            <span className="sr-only">{p.city}</span>
            <select
              value={day.citySlug ?? ""}
              onChange={(e) =>
                updateDay(day.id, { citySlug: e.target.value || null })
              }
              className="border-border bg-background text-foreground focus:border-accent h-7 rounded-md border px-2 text-xs font-medium focus:outline-none"
            >
              <option value="">-</option>
              {options.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="space-y-1 px-2 py-2">
        {items.length === 0 && !adding && (
          <p className="text-muted px-2 py-1 text-sm">{p.emptyDay}</p>
        )}
        {items.map((item, i) => (
          <DayItemRow
            key={item.id}
            item={item}
            isFirst={i === 0}
            isLast={i === items.length - 1}
            days={days}
            locale={locale}
            dict={dict}
          />
        ))}
      </div>

      <div className="border-border space-y-3 border-t px-4 py-3">
        {adding ? (
          <DayItemForm
            dict={dict}
            onCancel={() => setAdding(false)}
            onSubmit={(draft) => addDayItem(day.id, draft)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="text-accent inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
            >
              <Plus className="size-4" />
              {p.addItem}
            </button>
            {!noteOpen && (
              <button
                type="button"
                onClick={() => setNoteOpen(true)}
                className="text-muted hover:text-foreground inline-flex items-center gap-1.5 text-sm"
              >
                <NotebookPen className="size-4" />
                {p.dayNote}
              </button>
            )}
          </div>
        )}
        {noteOpen && (
          <label className="block">
            <span className="sr-only">{p.dayNote}</span>
            <textarea
              value={note}
              autoFocus={!day.body}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => {
                if (note !== day.body) updateDay(day.id, { body: note });
                if (!note.trim()) setNoteOpen(false);
              }}
              placeholder={p.dayNotePlaceholder}
              rows={2}
              maxLength={1000}
              className="border-border bg-background text-foreground placeholder:text-muted focus:border-accent w-full resize-none rounded-lg border px-3 py-2 text-sm focus:outline-none"
            />
          </label>
        )}
        {children}
      </div>
    </article>
  );
}
