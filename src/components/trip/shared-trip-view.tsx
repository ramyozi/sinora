"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { NotebookPen } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useJournalStore } from "@/features/travel-journal";
import {
  decodeSharedTrip,
  type ShareError,
  type SharedTrip,
} from "@/features/travel-journal/lib/share";
import { localizedPath } from "@/lib/navigation";
import { formatDateRange, formatIsoDate } from "@/lib/format";

type State =
  | { kind: "loading" }
  | { kind: "error"; error: ShareError }
  | { kind: "ready"; shared: SharedTrip };

export function SharedTripView({
  locale,
  dict,
  cityNames,
}: {
  locale: Locale;
  dict: Dictionary;
  cityNames: Record<string, string>;
}) {
  const t = dict.journal.share;
  const router = useRouter();
  const importSharedTrip = useJournalStore((s) => s.importSharedTrip);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let live = true;
    const read = () =>
      decodeSharedTrip(window.location.hash).then((result) => {
        if (!live) return;
        setState(
          result.ok
            ? { kind: "ready", shared: result.shared }
            : { kind: "error", error: result.error },
        );
      });
    read();
    window.addEventListener("hashchange", read);
    return () => {
      live = false;
      window.removeEventListener("hashchange", read);
    };
  }, []);

  const name = (slug: string | null) => (slug ? (cityNames[slug] ?? slug) : "");

  const program = useMemo(() => {
    if (state.kind !== "ready") return [];
    const { days, items } = state.shared;
    return [...days]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({
        day: d,
        items: items
          .filter((i) => i.dayId === d.id)
          .sort((a, b) => a.order - b.order),
      }));
  }, [state]);

  if (state.kind === "loading") {
    return (
      <p className="text-muted text-sm" aria-busy>
        {t.loading}
      </p>
    );
  }

  if (state.kind === "error") {
    const message =
      state.error === "future"
        ? t.future
        : state.error === "too-long"
          ? t.tooLongLink
          : t.invalid;
    return (
      <div className="rounded-card border-border bg-surface border p-6">
        <h1 className="text-foreground text-xl font-semibold">{t.title}</h1>
        <p role="alert" className="text-muted mt-2 max-w-xl text-sm">
          {message}
        </p>
      </div>
    );
  }

  const { trip } = state.shared;
  const stages = trip.cities.filter((c, i) => c !== trip.cities[i - 1]);

  function addToJournal() {
    if (state.kind !== "ready") return;
    const copy = importSharedTrip(state.shared);
    router.push(localizedPath(`/journal/${copy.id}`, locale));
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-muted text-sm">{t.title}</p>
        <h1 className="text-foreground text-2xl font-semibold">{trip.name}</h1>
        {trip.dates.start && trip.dates.end ? (
          <p className="text-muted text-sm">
            {formatDateRange(trip.dates.start, trip.dates.end, locale)}
          </p>
        ) : null}
        <p className="text-muted max-w-2xl text-sm">{t.intro}</p>
        <button
          type="button"
          onClick={addToJournal}
          className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors"
        >
          <NotebookPen className="size-4" aria-hidden />
          {t.import}
        </button>
      </header>

      <section
        aria-labelledby="shared-stages"
        className="rounded-card border-border bg-surface border p-4"
      >
        <h2 id="shared-stages" className="text-foreground font-semibold">
          {t.stages}
        </h2>
        <ol className="mt-2 flex flex-wrap gap-2">
          {stages.map((slug, i) => (
            <li
              key={`${slug}-${i}`}
              className="border-border rounded-full border px-3 py-1 text-sm"
            >
              {i + 1}. {name(slug)}
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="shared-program"
        className="rounded-card border-border bg-surface border p-4"
      >
        <h2 id="shared-program" className="text-foreground font-semibold">
          {t.program}
        </h2>
        {program.length === 0 ? (
          <p className="text-muted mt-2 text-sm">{t.noPlan}</p>
        ) : (
          <ol className="divide-border mt-2 divide-y">
            {program.map(({ day, items }) => (
              <li key={day.id} className="py-3">
                <p className="text-foreground text-sm font-semibold first-letter:uppercase">
                  {day.label}
                  <span className="text-muted ml-2 font-normal">
                    {formatIsoDate(day.date, locale, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                    {day.citySlug ? ` · ${name(day.citySlug)}` : ""}
                  </span>
                </p>
                {items.length > 0 ? (
                  <ul className="text-muted mt-1 space-y-0.5 text-sm">
                    {items.map((item) => (
                      <li key={item.id}>
                        {item.startTime ? `${item.startTime} ` : ""}
                        {item.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="text-muted text-xs">{t.privacy}</p>
    </div>
  );
}
