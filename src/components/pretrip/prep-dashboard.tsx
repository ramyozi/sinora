"use client";

import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CalendarClock,
  Plane,
  Route,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { essentialsList, seasonList } from "@/data/pretrip/packing";
import { timelineBuckets, timelineTasks } from "@/data/pretrip/timeline";
import { checklistKey, usePrepStore } from "@/features/prep/store";
import { useNextTrip, usePrepHydrated } from "@/features/prep/hooks";
import {
  daysBetween,
  progressOf,
  seasonOfDate,
  shiftDate,
  TIMELINE_OFFSET,
} from "@/features/prep/lib";
import { localizedPath } from "@/lib/navigation";

// Tableau de bord du hub : compte à rebours du prochain voyage et avancement
// des deux checklists, lus sur l'appareil.
export function PrepDashboard({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.dashboard;
  const hydrated = usePrepHydrated();
  const storedChecked = usePrepStore((s) => s.checked);
  const checked = hydrated ? storedChecked : {};
  const { trip, today } = useNextTrip();

  const start = trip?.dates.start ?? null;
  const season = start ? seasonOfDate(start) : "printemps";
  const packingKeys = [...essentialsList(), ...seasonList(season)].map((i) =>
    checklistKey("packing", i.slug),
  );
  const packing = progressOf(packingKeys, checked);
  const timeline = progressOf(
    timelineTasks.map((task) => checklistKey("timeline", task.slug)),
    checked,
  );

  const daysLeft = start && today ? daysBetween(today, start) : null;
  // Premier palier dont il reste des tâches à cocher.
  const pendingBucket = timelineBuckets.find((bucket) =>
    timelineTasks.some(
      (task) =>
        task.bucket === bucket && !checked[checklistKey("timeline", task.slug)],
    ),
  );
  const pendingCount = pendingBucket
    ? timelineTasks.filter(
        (task) =>
          task.bucket === pendingBucket &&
          !checked[checklistKey("timeline", task.slug)],
      ).length
    : 0;

  let stepText: string | null = null;
  if (start && today && pendingBucket && daysLeft !== null && daysLeft > 0) {
    const stepDate = shiftDate(start, TIMELINE_OFFSET[pendingBucket]);
    const step = dict.pretrip.timelineStrip.buckets[pendingBucket];
    stepText = (stepDate < today ? t.catchUp : t.nextStep)
      .replace("{step}", step)
      .replace(
        "{date}",
        new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "long",
        }).format(new Date(`${stepDate}T12:00:00Z`)),
      )
      .replace("{n}", String(pendingCount));
  }

  let countdown: string;
  if (!trip) countdown = t.noTrip;
  else if (daysLeft === null) countdown = t.noDates;
  else if (daysLeft > 1)
    countdown = t.daysLeft.replace("{n}", String(daysLeft));
  else if (daysLeft === 1) countdown = t.tomorrow;
  else countdown = t.ongoing;

  return (
    <section
      aria-labelledby="prep-dashboard-title"
      className="rounded-card border-border bg-surface grid overflow-hidden border lg:grid-cols-[1.1fr_1fr_1fr]"
    >
      <div className="relative bg-[#10664c] p-6 text-white sm:p-7">
        <h2
          id="prep-dashboard-title"
          className="text-xs font-semibold tracking-wide text-white/75 uppercase"
        >
          {t.title}
        </h2>
        <div className="mt-4 flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/15">
            <Plane className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-2xl leading-tight font-semibold text-balance">
              {countdown}
            </p>
            {trip && (
              <p className="mt-1 truncate text-sm text-white/80">{trip.name}</p>
            )}
          </div>
        </div>
        {stepText && <p className="mt-5 text-sm text-white/85">{stepText}</p>}
        {!trip && (
          <Link
            href={localizedPath("/route-planner", locale)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#10664c] transition-opacity hover:opacity-90"
          >
            <Route className="size-4" aria-hidden />
            {t.planTrip}
          </Link>
        )}
      </div>

      <ProgressTile
        href={localizedPath("/preparer/calendrier", locale)}
        icon={<CalendarClock className="size-5" aria-hidden />}
        title={t.timeline}
        done={timeline.done}
        total={timeline.total}
        percent={timeline.percent}
        doneLabel={t.done}
        cta={t.open}
      />
      <ProgressTile
        href={localizedPath("/preparer/bagages", locale)}
        icon={<Briefcase className="size-5" aria-hidden />}
        title={t.packing}
        done={packing.done}
        total={packing.total}
        percent={packing.percent}
        doneLabel={t.done}
        cta={t.open}
      />
    </section>
  );
}

function ProgressTile({
  href,
  icon,
  title,
  done,
  total,
  percent,
  doneLabel,
  cta,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  done: number;
  total: number;
  percent: number;
  doneLabel: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="group border-border hover:bg-surface-muted flex flex-col border-t p-6 transition-colors sm:p-7 lg:border-t-0 lg:border-l"
    >
      <div className="flex items-center gap-3">
        <span className="bg-accent/10 text-accent grid size-10 place-items-center rounded-xl">
          {icon}
        </span>
        <h3 className="text-foreground font-semibold">{title}</h3>
      </div>
      <p className="text-foreground mt-5 text-3xl font-semibold tabular-nums">
        {percent} %
      </p>
      <p className="text-muted mt-1 text-sm tabular-nums">
        {doneLabel
          .replace("{done}", String(done))
          .replace("{total}", String(total))}
      </p>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="bg-surface-muted mt-4 h-2 overflow-hidden rounded-full"
      >
        <div
          className="bg-jade h-full rounded-full transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-accent mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium">
        {cta}
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </span>
    </Link>
  );
}
