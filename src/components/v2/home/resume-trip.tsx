"use client";

import Link from "next/link";
import { ChevronRight, NotebookPen } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useNextTrip } from "@/features/prep/hooks";
import { daysBetween } from "@/features/prep/lib";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";

/**
 * Raccourci vers le voyage en cours ou le prochain départ du carnet. Rien ne
 * s'affiche sans voyage daté à venir.
 */
export function ResumeTrip({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.hero.resume;
  const { trip, today } = useNextTrip();
  if (!trip) return null;

  const start = trip.dates.start;
  const end = trip.dates.end ?? start;
  const until = start && today ? daysBetween(today, start) : null;
  let note = t.noDates;
  if (until !== null && until > 1) note = fmt(t.inDays, { n: until });
  else if (until === 1) note = t.tomorrow;
  else if (until !== null && start && end)
    note = fmt(dict.beta.home.tripDay, {
      n: daysBetween(start, today) + 1,
      m: daysBetween(start, end) + 1,
    });

  return (
    <section className="s-sec s-wrap">
      <Link
        href={localizedPath(`/journal/${trip.id}`, locale)}
        className="s-card flex items-center gap-3 p-3 pr-4"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--s-red)] text-white">
          <NotebookPen className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="s-sm block text-[var(--s-mut)]">{t.label}</span>
          <span className="block truncate font-semibold">{trip.name}</span>
          <span className="s-sm block text-[var(--s-mut)]">{note}</span>
        </span>
        <ChevronRight className="size-5 shrink-0" aria-hidden />
      </Link>
    </section>
  );
}
