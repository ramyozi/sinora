"use client";

import { useState } from "react";
import { CalendarDays, RotateCcw } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Season } from "@/data/cities/types";
import { SEASONS } from "@/data/cities";
import { essentialsList, seasonList } from "@/data/pretrip/packing";
import { checklistKey, usePrepStore } from "@/features/prep/store";
import { useNextTrip, usePrepHydrated } from "@/features/prep/hooks";
import { progressOf, seasonOfDate } from "@/features/prep/lib";
import { ChecklistProgress, ChecklistRow } from "../checklist-row";
import { cn } from "@/lib/cn";

// Checklist de bagages : essentiels et saison, cases gardées sur l'appareil.
// La saison suit le prochain voyage du carnet quand il y en a un.
export function PackingChecklist({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.packing;
  const hydrated = usePrepHydrated();
  const storedChecked = usePrepStore((s) => s.checked);
  const toggle = usePrepStore((s) => s.toggle);
  const resetList = usePrepStore((s) => s.resetList);
  const checked = hydrated ? storedChecked : {};
  const { trip } = useNextTrip();
  const tripSeason = trip?.dates.start ? seasonOfDate(trip.dates.start) : null;
  const [picked, setPicked] = useState<Season | null>(null);
  const season: Season = picked ?? tripSeason ?? "printemps";

  const essentials = essentialsList();
  const seasonal = seasonList(season);
  const keys = [...essentials, ...seasonal].map((i) =>
    checklistKey("packing", i.slug),
  );
  const progress = progressOf(keys, checked);

  return (
    <div className="space-y-10">
      <div className="rounded-card border-border bg-surface max-w-2xl space-y-3 border p-5">
        <ChecklistProgress
          done={progress.done}
          total={progress.total}
          label={t.progress}
        />
        <div className="text-muted flex flex-wrap items-center justify-between gap-3 text-xs">
          {trip && tripSeason ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              {t.tripSeason
                .replace("{trip}", trip.name)
                .replace("{season}", dict.labels.seasons[tripSeason])}
            </span>
          ) : (
            <span>{t.savedOnDevice}</span>
          )}
          {progress.done > 0 && (
            <button
              type="button"
              onClick={() => resetList("packing")}
              className="text-foreground hover:text-accent inline-flex items-center gap-1 font-medium"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              {t.reset}
            </button>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-foreground text-2xl font-semibold tracking-tight">
          {t.essentialsTitle}
        </h2>
        <p className="text-muted mt-2">{t.essentialsSubtitle}</p>
        <ul className="rounded-card border-border bg-surface mt-6 max-w-2xl space-y-3 border p-5">
          {essentials.map((item) => {
            const key = checklistKey("packing", item.slug);
            return (
              <ChecklistRow
                key={item.slug}
                label={item.label[locale]}
                note={item.note?.[locale]}
                checked={Boolean(checked[key])}
                onToggle={() => toggle(key)}
              />
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="text-foreground text-2xl font-semibold tracking-tight">
          {t.seasonalTitle}
        </h2>
        <p className="text-muted mt-2">{t.seasonalSubtitle}</p>
        <div className="mt-6 max-w-2xl">
          <div role="tablist" className="flex flex-wrap gap-2">
            {SEASONS.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={s === season}
                onClick={() => setPicked(s)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  s === season
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface text-foreground hover:bg-surface-muted",
                )}
              >
                {dict.labels.seasons[s]}
              </button>
            ))}
          </div>
          <ul
            role="tabpanel"
            className="rounded-card border-border bg-surface mt-4 space-y-3 border p-5"
          >
            {seasonal.map((item) => {
              const key = checklistKey("packing", item.slug);
              return (
                <ChecklistRow
                  key={item.slug}
                  label={item.label[locale]}
                  note={item.note?.[locale]}
                  checked={Boolean(checked[key])}
                  onToggle={() => toggle(key)}
                />
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
