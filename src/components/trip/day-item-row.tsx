"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  useJournalStore,
  type DailyDay,
  type DailyItem,
} from "@/features/travel-journal";
import { localizedPath } from "@/lib/navigation";
import { formatIsoDate } from "@/lib/format";
import { DayItemForm } from "./day-item-form";
import { KIND_ICONS, KIND_TONES } from "./item-kinds";
import { ChineseCardButton, useChinesePlace } from "./chinese-card";

interface Props {
  item: DailyItem;
  isFirst: boolean;
  isLast: boolean;
  days: DailyDay[];
  locale: Locale;
  dict: Dictionary;
}

const iconButton =
  "grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

function refHref(item: DailyItem, locale: Locale): string | null {
  if (!item.ref) return null;
  const base = item.ref.kind === "event" ? "/events" : "/activites";
  return localizedPath(`${base}/${item.ref.slug}`, locale);
}

export function DayItemRow({
  item,
  isFirst,
  isLast,
  days,
  locale,
  dict,
}: Props) {
  const p = dict.journal.trip.plan;
  const updateDayItem = useJournalStore((s) => s.updateDayItem);
  const removeDayItem = useJournalStore((s) => s.removeDayItem);
  const moveDayItem = useJournalStore((s) => s.moveDayItem);
  const moveItemToDay = useJournalStore((s) => s.moveItemToDay);
  const [editing, setEditing] = useState(false);
  const place = useChinesePlace(item.ref);

  if (editing) {
    return (
      <div className="border-accent/30 bg-background rounded-lg border p-3">
        <DayItemForm
          dict={dict}
          initial={{
            label: item.label,
            kind: item.kind,
            startTime: item.startTime,
            endTime: item.endTime,
            note: item.note,
          }}
          onCancel={() => setEditing(false)}
          onSubmit={(draft) => {
            updateDayItem(item.id, draft);
            setEditing(false);
          }}
        />
      </div>
    );
  }

  const Icon = KIND_ICONS[item.kind];
  const href = refHref(item, locale);
  const time = item.startTime
    ? item.endTime
      ? `${item.startTime} - ${item.endTime}`
      : item.startTime
    : null;

  return (
    <div className="group hover:bg-surface-muted/60 flex items-start gap-3 rounded-lg px-2 py-2 transition-colors">
      <span
        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${KIND_TONES[item.kind]}`}
        title={p.kinds[item.kind]}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          {time && (
            <span className="text-accent text-xs font-semibold tabular-nums">
              {time}
            </span>
          )}
          <span className="text-foreground text-sm font-medium">
            {item.label}
          </span>
          {href && (
            <Link
              href={href}
              className="text-muted hover:text-accent inline-flex items-center gap-1 text-xs"
            >
              <ExternalLink className="size-3" />
              <span className="sr-only">{item.label}</span>
            </Link>
          )}
        </div>
        {item.note && <p className="text-muted mt-0.5 text-xs">{item.note}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        {place && (
          <ChineseCardButton
            place={place}
            dict={dict}
            className={`${iconButton} text-accent`}
          />
        )}
        <button
          type="button"
          className={iconButton}
          disabled={isFirst}
          onClick={() => moveDayItem(item.id, -1)}
          aria-label={p.moveUp}
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          className={iconButton}
          disabled={isLast}
          onClick={() => moveDayItem(item.id, 1)}
          aria-label={p.moveDown}
        >
          <ChevronDown className="size-4" />
        </button>
        {days.length > 1 && (
          <label
            className={`${iconButton} relative cursor-pointer`}
            title={p.moveToDay}
          >
            <CalendarDays className="size-3.5" />
            <span className="sr-only">{p.moveToDay}</span>
            <select
              value=""
              onChange={(e) =>
                e.target.value && moveItemToDay(item.id, e.target.value)
              }
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              <option value="">{p.moveToDay}</option>
              {days
                .filter((d) => d.id !== item.dayId)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {formatIsoDate(d.date, locale, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </option>
                ))}
            </select>
          </label>
        )}
        <button
          type="button"
          className={iconButton}
          onClick={() => setEditing(true)}
          aria-label={p.edit}
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          type="button"
          className={`${iconButton} hover:text-accent`}
          onClick={() => removeDayItem(item.id)}
          aria-label={p.remove}
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
