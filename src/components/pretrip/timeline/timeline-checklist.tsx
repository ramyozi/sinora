"use client";

import Link from "next/link";
import { ArrowRight, Check, PlaneTakeoff, RotateCcw } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  timelineBuckets,
  timelineTasks,
  type TimelineBucket,
} from "@/data/pretrip/timeline";
import { checklistKey, usePrepStore } from "@/features/prep/store";
import { useNextTrip, usePrepHydrated } from "@/features/prep/hooks";
import { daysBetween, progressOf, shiftDate } from "@/features/prep/lib";
import { localizedPath } from "@/lib/navigation";
import { ChecklistProgress } from "../checklist-row";
import { cn } from "@/lib/cn";

const OFFSET: Record<TimelineBucket, number> = {
  "j-30": -30,
  "j-15": -15,
  "j-7": -7,
  "j-1": -1,
};

function formatDay(iso: string, locale: Locale): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
  });
}

// Calendrier J-30 à J-1 cochable. Avec un voyage dans le carnet, chaque palier
// reçoit sa date réelle et le palier en cours est mis en avant.
export function TimelineChecklist({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.timeline;
  const hydrated = usePrepHydrated();
  const storedChecked = usePrepStore((s) => s.checked);
  const toggle = usePrepStore((s) => s.toggle);
  const resetList = usePrepStore((s) => s.resetList);
  const checked = hydrated ? storedChecked : {};
  const { trip, today } = useNextTrip();
  const start = trip?.dates.start ?? null;
  const daysLeft = start && today ? daysBetween(today, start) : null;

  // Palier courant : le dernier dont la date est passée.
  const current =
    start && today
      ? [...timelineBuckets]
          .reverse()
          .find((b) => shiftDate(start, OFFSET[b]) <= today)
      : undefined;

  const allKeys = timelineTasks.map((task) =>
    checklistKey("timeline", task.slug),
  );
  const progress = progressOf(allKeys, checked);

  return (
    <div className="space-y-12">
      <div className="rounded-card border-border bg-surface space-y-4 border p-5 sm:p-6">
        {trip && start && daysLeft !== null && (
          <p className="text-foreground flex items-center gap-2 text-sm">
            <PlaneTakeoff className="text-accent size-4" aria-hidden />
            {daysLeft > 0
              ? t.daysLeft
                  .replace("{n}", String(daysLeft))
                  .replace("{trip}", trip.name)
              : t.onTrip.replace("{trip}", trip.name)}
          </p>
        )}
        <ChecklistProgress
          done={progress.done}
          total={progress.total}
          label={t.progress}
        />
        <div className="text-muted flex flex-wrap items-center justify-between gap-3 text-xs">
          <span>{trip ? t.datesFromTrip : t.addTripHint}</span>
          {progress.done > 0 && (
            <button
              type="button"
              onClick={() => resetList("timeline")}
              className="text-foreground hover:text-accent inline-flex items-center gap-1 font-medium"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              {t.reset}
            </button>
          )}
        </div>
      </div>

      {timelineBuckets.map((bucket) => {
        const tasks = timelineTasks.filter((task) => task.bucket === bucket);
        const keys = tasks.map((task) => checklistKey("timeline", task.slug));
        const bucketProgress = progressOf(keys, checked);
        const isCurrent = bucket === current;
        return (
          <section
            key={bucket}
            className="grid gap-6 md:grid-cols-[11rem_1fr] md:gap-10"
          >
            <header>
              <h2
                className={cn(
                  "font-mono text-3xl font-semibold",
                  isCurrent ? "text-accent" : "text-foreground",
                )}
              >
                {t.buckets[bucket]}
              </h2>
              {start && (
                <p className="text-foreground mt-1 text-sm font-medium">
                  {formatDay(shiftDate(start, OFFSET[bucket]), locale)}
                </p>
              )}
              <p className="text-muted mt-2 text-sm">
                {t.bucketsSubtitle[bucket]}
              </p>
              <p className="text-muted mt-3 text-xs tabular-nums">
                {bucketProgress.done}/{bucketProgress.total}
                {isCurrent && (
                  <span className="bg-accent/10 text-accent ml-2 rounded-full px-2 py-0.5 font-medium">
                    {t.now}
                  </span>
                )}
              </p>
            </header>
            <ul className="grid gap-4 sm:grid-cols-2">
              {tasks.map((task) => {
                const key = checklistKey("timeline", task.slug);
                const done = Boolean(checked[key]);
                return (
                  <li
                    key={task.slug}
                    className={cn(
                      "rounded-card bg-surface border p-5 transition-colors",
                      done ? "border-jade/40" : "border-border",
                    )}
                  >
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggle(key)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "peer-focus-visible:ring-accent mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:ring-2",
                          done
                            ? "border-jade bg-jade text-white"
                            : "border-border text-transparent",
                        )}
                      >
                        <Check className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              "text-base font-semibold",
                              done
                                ? "text-muted line-through"
                                : "text-foreground",
                            )}
                          >
                            {task.title[locale]}
                          </span>
                          <span className="bg-surface-muted text-foreground shrink-0 rounded-full px-2.5 py-1 text-xs font-medium">
                            {t.categories[task.category]}
                          </span>
                        </span>
                        <span className="text-muted mt-2 block text-sm leading-relaxed">
                          {task.detail[locale]}
                        </span>
                      </span>
                    </label>
                    {task.moduleSlug && (
                      <Link
                        href={localizedPath(
                          `/preparer/${task.moduleSlug}`,
                          locale,
                        )}
                        className="text-accent mt-3 ml-9 inline-flex items-center gap-1 text-xs font-medium hover:underline"
                      >
                        {t.openModule}
                        <ArrowRight className="size-3" aria-hidden />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
