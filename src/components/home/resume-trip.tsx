"use client";

import Link from "next/link";
import { ArrowRight, NotebookPen } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useNextTrip } from "@/features/prep/hooks";
import { daysBetween } from "@/features/prep/lib";
import { localizedPath } from "@/lib/navigation";

// Raccourci vers le voyage en cours ou le prochain départ du carnet, affiché
// seulement quand il y en a un.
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
  const days = start && today ? daysBetween(today, start) : null;
  let note = t.noDates;
  if (days !== null && days > 1) note = t.inDays.replace("{n}", String(days));
  else if (days === 1) note = t.tomorrow;
  else if (days !== null) note = t.ongoing;

  return (
    <Link
      href={localizedPath(`/journal/${trip.id}`, locale)}
      className="group border-border bg-surface hover:border-accent/40 mx-auto mt-6 flex max-w-md items-center gap-3 rounded-2xl border p-3 pr-4 text-left shadow-sm transition-colors lg:mx-0"
    >
      <span className="bg-jade/10 text-jade grid size-10 shrink-0 place-items-center rounded-xl">
        <NotebookPen className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-muted block text-xs">{t.label}</span>
        <span className="text-foreground block truncate font-semibold">
          {trip.name}
        </span>
        <span className="text-muted block text-xs">{note}</span>
      </span>
      <ArrowRight
        className="text-accent size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
