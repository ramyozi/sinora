"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CityRegion } from "@/data/cities";
import type { EventCategory, EventCrowd, SinoraEvent } from "@/data/events";
import {
  EVENT_SORTS,
  ONGOING_GROUP,
  applyRelaxation,
  filterEntries,
  filterRelaxations,
  groupByMonth,
  selectOccurrences,
  sortEntries,
  type EventFilterState,
  type EventSort,
  type FilterRelaxation,
} from "@/data/events/filters";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import type { EventCity } from "@/components/events/event-card";
import { useUrlFilters } from "@/lib/url-filters";
import { clampPage, pageSlice } from "@/lib/pagination";
import { Pagination } from "@/components/ui/pagination";
import { haversineKm } from "@/lib/geo";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import { useToday } from "@/components/trip/trip-phase";
import { isIsoDate } from "@/features/travel-journal/lib/day-plan";
import { CompactRow, EventRow, Tile } from "@/components/v2/ui/primitives";
import { ViewSwitch } from "@/components/v2/ui/view-switch";
import { SubscribeCalendar } from "@/components/v2/ui/subscribe-calendar";
import type { ListView } from "@/lib/list-view/views";
import { EventsCalendar } from "./events-calendar";
import { monthCounts, monthRange } from "./months";

const PAGE_SIZE = 24;
const CROWDS: EventCrowd[] = ["calme", "modere", "dense", "extreme"];
const RADII = [50, 100, 200, 300];
// En dessous, la liste propose des pistes pour élargir la recherche.
const FEW_RESULTS = 3;

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

interface Props {
  events: SinoraEvent[];
  cityBySlug: Record<string, EventCity & { region: CityRegion }>;
  imageBySlug: Record<string, Pick<WikiLeadImage, "url"> | null>;
  serverToday: string;
  locale: Locale;
  dict: Dictionary;
  title: string;
  initialView: ListView;
}

// Agenda de la bêta : densité par mois, recherche, filtres en feuille sur
// mobile et en colonne sur grand écran, liste datée par mois.
export function V2EventsExplorer({
  events,
  cityBySlug,
  imageBySlug,
  serverToday,
  locale,
  dict,
  title,
  initialView,
}: Props) {
  const ev = dict.events;
  const f = ev.filters;
  const t = dict.beta.agenda;
  const url = useUrlFilters();
  const today = useToday() ?? serverToday;
  const [query, setLocalQuery] = useState("");
  const [sheet, setSheet] = useState(false);
  const [view, setView] = useState<ListView>(initialView);
  const sheetRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = sheetRef.current;
    if (!d) return;
    if (sheet && !d.open) d.showModal();
    if (!sheet && d.open) d.close();
  }, [sheet]);

  const setQuery = (value: string) => {
    if (url.get("page")) url.setMany({});
    setLocalQuery(value);
  };

  const radiusParam = Number(url.get("radius"));
  const sortParam = url.get("sort") as EventSort | null;
  const state: EventFilterState = {
    query,
    categories: url.getList("category") as EventCategory[],
    cities: url.getList("city"),
    crowds: url.getList("crowd") as EventCrowd[],
    from: isIsoDate(url.get("from")) ? url.get("from") : null,
    to: isIsoDate(url.get("to")) ? url.get("to") : null,
    radiusKm: RADII.includes(radiusParam) ? radiusParam : null,
    sort: sortParam && EVENT_SORTS.includes(sortParam) ? sortParam : "date",
  };

  const distanceKm = useMemo(
    () => (a: string, b: string) => {
      const ca = cityBySlug[a];
      const cb = cityBySlug[b];
      return ca && cb
        ? Math.round(haversineKm(ca.coordinates, cb.coordinates))
        : null;
    },
    [cityBySlug],
  );

  const results = sortEntries(
    filterEntries(
      selectOccurrences(events, today, state.from, state.to),
      state,
      { distanceKm },
    ),
    state.sort,
    (e) => e.title[locale],
  );
  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const page = clampPage(url.get("page"), totalPages);
  const visible = pageSlice(results, page, PAGE_SIZE);
  const groups =
    state.sort === "date"
      ? groupByMonth(visible, today)
      : [{ month: "", entries: visible }];

  // Liste vide ou presque : pistes d'assouplissement avec leur nombre de
  // résultats, calculé sur le même moteur. Une piste n'est gardée que si elle
  // en apporte davantage.
  const suggestions =
    results.length >= FEW_RESULTS
      ? []
      : filterRelaxations(state, RADII)
          .map((relaxation) => {
            const next = applyRelaxation(state, relaxation);
            const count = filterEntries(
              selectOccurrences(events, today, next.from, next.to),
              next,
              { distanceKm },
            ).length;
            return { relaxation, count };
          })
          .filter((x) => x.count > results.length);

  function suggestionLabel(r: FilterRelaxation): string {
    const s = f.suggest;
    switch (r.kind) {
      case "radius":
        return fmt(s.radius, { n: r.radiusKm });
      case "widen-dates":
        return s.widenDates;
      case "without-query":
        return s.withoutQuery;
      case "without-categories":
        return s.withoutCategories;
      case "without-crowds":
        return s.withoutCrowds;
      case "without-cities":
        return s.withoutCities;
      case "without-dates":
        return s.withoutDates;
    }
  }

  function applySuggestion(r: FilterRelaxation) {
    switch (r.kind) {
      case "radius":
        return url.setMany({ radius: String(r.radiusKm) });
      case "widen-dates":
        return url.setMany({ from: r.from, to: r.to });
      case "without-query":
        return setQuery("");
      case "without-categories":
        return url.setMany({ category: null });
      case "without-crowds":
        return url.setMany({ crowd: null });
      case "without-cities":
        return url.setMany({ city: null, radius: null });
      case "without-dates":
        return url.setMany({ from: null, to: null });
    }
  }

  const suggestionChips =
    suggestions.length > 0 ? (
      <ul className="s-chips mt-3 flex-wrap">
        {suggestions.map(({ relaxation, count }) => (
          <li key={relaxation.kind}>
            <button
              type="button"
              className="s-chip"
              onClick={() => applySuggestion(relaxation)}
            >
              {suggestionLabel(relaxation)}
              <span className="ml-1.5 opacity-75">
                {count === 1 ? f.resultsOne : fmt(f.results, { n: count })}
              </span>
            </button>
          </li>
        ))}
      </ul>
    ) : null;

  // Densité : nombre d'événements par mois avec les autres filtres actifs.
  const density = monthCounts(
    events,
    today,
    6,
    (list) =>
      filterEntries(list, { ...state, from: null, to: null }, { distanceKm })
        .length,
  );
  const maxCount = Math.max(1, ...density.map((d) => d.count));

  function setMonth(month: string) {
    const { start, end } = monthRange(month);
    const active = state.from === start && state.to === end;
    url.setMany({ from: active ? null : start, to: active ? null : end });
  }

  const categories = Array.from(new Set(events.map((e) => e.category)));
  const cityOptions = Object.values(cityBySlug)
    .filter((c) => !state.cities.includes(c.slug))
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));

  const activeCount =
    state.categories.length +
    state.cities.length +
    state.crowds.length +
    (state.from || state.to ? 1 : 0) +
    (state.sort !== "date" ? 1 : 0);

  function resetAll() {
    url.reset(["category", "city", "crowd", "from", "to", "radius", "sort"]);
    setQuery("");
  }

  const countLabel =
    results.length === 1 ? f.resultsOne : fmt(f.results, { n: results.length });

  const filterPanel = (
    <div className="space-y-5">
      <fieldset>
        <legend className="s-b mb-2">{f.dates}</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="s-sm">
            <span className="s-mut mb-1 block">{f.from}</span>
            <input
              type="date"
              className="s-field s-flat w-full px-3"
              value={state.from ?? ""}
              min={today}
              onChange={(e) => url.setMany({ from: e.target.value || null })}
            />
          </label>
          <label className="s-sm">
            <span className="s-mut mb-1 block">{f.to}</span>
            <input
              type="date"
              className="s-field s-flat w-full px-3"
              value={state.to ?? ""}
              min={state.from ?? today}
              onChange={(e) => url.setMany({ to: e.target.value || null })}
            />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="s-b mb-2">{f.cities}</legend>
        {state.cities.length > 0 ? (
          <div className="s-chips mb-2">
            {state.cities.map((slug) => {
              const name = cityBySlug[slug]?.name[locale] ?? slug;
              return (
                <button
                  key={slug}
                  type="button"
                  className="s-chip s-on"
                  aria-label={fmt(f.remove, { label: name })}
                  onClick={() =>
                    url.setMany({
                      city: state.cities.filter((c) => c !== slug),
                      ...(state.cities.length === 1 ? { radius: null } : {}),
                    })
                  }
                >
                  {name}
                  <X className="size-3.5" aria-hidden />
                </button>
              );
            })}
          </div>
        ) : null}
        <select
          className="s-field s-flat w-full px-3"
          value=""
          aria-label={f.addCity}
          onChange={(e) => {
            if (e.target.value)
              url.setMany({ city: [...state.cities, e.target.value] });
          }}
        >
          <option value="">{f.addCity}</option>
          {cityOptions.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name[locale]}
            </option>
          ))}
        </select>
        {state.cities.length === 1 ? (
          <select
            className="s-field s-flat mt-2 w-full px-3"
            value={state.radiusKm ?? ""}
            aria-label={f.radius}
            onChange={(e) => url.setMany({ radius: e.target.value || null })}
          >
            <option value="">{f.cityOnly}</option>
            {RADII.map((r) => (
              <option key={r} value={r}>
                {f.radius} {r} km
              </option>
            ))}
          </select>
        ) : null}
      </fieldset>

      <fieldset>
        <legend className="s-b mb-2">{f.categories}</legend>
        <div className="s-chips">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className="s-chip"
              aria-pressed={state.categories.includes(c)}
              onClick={() =>
                url.setMany({ category: toggle(state.categories, c) })
              }
            >
              {ev.categories[c]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="s-b mb-2">{f.crowds}</legend>
        <div className="s-chips">
          {CROWDS.map((c) => (
            <button
              key={c}
              type="button"
              className="s-chip"
              aria-pressed={state.crowds.includes(c)}
              onClick={() => url.setMany({ crowd: toggle(state.crowds, c) })}
            >
              {ev.crowdLabels[c]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="s-b mb-2">{f.sort}</legend>
        <div className="s-seg">
          {EVENT_SORTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={state.sort === s}
              onClick={() => url.setMany({ sort: s === "date" ? null : s })}
            >
              {f.sorts[s]}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <>
      <section className="s-gnavy">
        <div className="s-wrap pt-[22px] pb-4 lg:pt-10 lg:pb-8">
          <h1 className="s-h1">{title}</h1>
          <p className="s-sm mt-1.5 text-[#b9c6da]">{t.subtitle}</p>
          <div
            className="mt-4 grid grid-cols-6 items-end gap-2"
            role="group"
            aria-label={t.density}
          >
            {density.map(({ month, count }) => {
              const { start, end } = monthRange(month);
              const on = state.from === start && state.to === end;
              return (
                <button
                  key={month}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMonth(month)}
                  className="flex flex-col items-center gap-1 rounded-md py-1 text-white"
                >
                  <span className="flex h-12 w-full items-end justify-center lg:h-20">
                    <span
                      className={`block w-3 rounded-sm lg:w-6 ${on ? "bg-white" : "bg-white/45"}`}
                      style={{
                        height: `${Math.max(8, (count / maxCount) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className="s-xs font-semibold first-letter:uppercase">
                    {formatIsoDate(`${month}-01`, locale, { month: "short" })}
                  </span>
                  <span className="s-xs text-[#b9c6da]">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="s-wrap pt-3.5 lg:grid lg:grid-cols-[300px_1fr] lg:gap-8 lg:pt-8">
        <aside className="hidden lg:block">
          <div className="s-card sticky top-[84px] p-4">
            {filterPanel}
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={resetAll}
                className="s-btn2 mt-5 h-11 w-full"
              >
                {f.reset}
              </button>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex gap-2">
            <label className="s-field s-flat min-w-0 flex-1">
              <Search className="size-[18px] flex-none" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ev.searchPlaceholder}
                aria-label={ev.searchPlaceholder}
              />
            </label>
            <button
              type="button"
              className="s-btn2 h-11 lg:hidden!"
              aria-haspopup="dialog"
              onClick={() => setSheet(true)}
            >
              <SlidersHorizontal className="size-[18px]" aria-hidden />
              {t.filters}
              {activeCount > 0 ? (
                <span className="s-badge px-1.5 py-0 text-xs">
                  {activeCount}
                </span>
              ) : null}
            </button>
          </div>

          <ViewSwitch
            list="events"
            current={view}
            labels={dict.beta.views}
            onChange={setView}
            className="mt-3"
          />

          {state.cities.length === 1 && cityBySlug[state.cities[0]] ? (
            <div className="mt-3">
              <SubscribeCalendar
                city={state.cities[0]}
                cityName={cityBySlug[state.cities[0]].name[locale]}
                locale={locale}
                dict={dict}
              />
            </div>
          ) : null}
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="s-sm s-b" aria-live="polite">
              {countLabel}
            </span>
            {activeCount > 0 || query ? (
              <button
                type="button"
                onClick={resetAll}
                className="s-sm s-b text-[var(--s-navy)] underline"
              >
                {f.reset}
              </button>
            ) : null}
          </div>

          <div id="events-results" className="scroll-mt-24">
            {results.length === 0 ? (
              <div className="s-card mt-3 p-4">
                <p className="s-mut">
                  {activeCount > 0 || query ? f.suggest.title : ev.empty}
                </p>
                {activeCount > 0 || query ? (
                  <>
                    <p className="s-sm s-mut mt-1">
                      {suggestions.length > 0 ? f.suggest.hint : f.suggest.none}
                    </p>
                    {suggestionChips}
                  </>
                ) : null}
              </div>
            ) : view === "calendar" ? (
              <EventsCalendar
                entries={results}
                today={today}
                locale={locale}
                dict={dict}
                cityOf={(slug) => {
                  const c = cityBySlug[slug];
                  return c
                    ? { name: c.name[locale], region: c.region }
                    : undefined;
                }}
              />
            ) : (
              groups.map((group) => (
                <section key={group.month || "all"} className="mt-5">
                  {group.month ? (
                    <h2 className="s-h2 mb-2 text-[18px] first-letter:uppercase">
                      {group.month === ONGOING_GROUP
                        ? f.ongoingGroup
                        : formatIsoDate(`${group.month}-01`, locale, {
                            month: "long",
                            year: "numeric",
                          })}
                    </h2>
                  ) : null}
                  {view === "grid" ? (
                    <ul className="s-vgrid">
                      {group.entries.map(({ event, occurrence }) => {
                        const city = cityBySlug[event.citySlug];
                        return (
                          <li key={`${event.slug}-${occurrence.start}`}>
                            <Tile
                              href={localizedPath(
                                `/events/${event.slug}`,
                                locale,
                              )}
                              image={imageBySlug[event.slug] ?? null}
                              tag={formatIsoDate(occurrence.start, locale, {
                                day: "numeric",
                                month: "short",
                              })}
                              title={event.title[locale]}
                              sub={<span>{ev.categories[event.category]}</span>}
                              meta={city?.name[locale]}
                              region={city?.region}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : view === "compact" ? (
                    <ul className="s-card s-stack">
                      {group.entries.map(({ event, occurrence }) => {
                        const city = cityBySlug[event.citySlug];
                        return (
                          <li key={`${event.slug}-${occurrence.start}`}>
                            <CompactRow
                              href={localizedPath(
                                `/events/${event.slug}`,
                                locale,
                              )}
                              lead={formatIsoDate(occurrence.start, locale, {
                                day: "numeric",
                                month: "short",
                              })}
                              title={event.title[locale]}
                              aside={city?.name[locale]}
                              region={city?.region}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="s-card s-stack">
                      {group.entries.map(({ event, occurrence }) => {
                        const city = cityBySlug[event.citySlug];
                        const image = imageBySlug[event.slug];
                        return (
                          <EventRow
                            key={`${event.slug}-${occurrence.start}`}
                            href={localizedPath(
                              `/events/${event.slug}`,
                              locale,
                            )}
                            day={formatIsoDate(occurrence.start, locale, {
                              day: "numeric",
                            })}
                            weekday={formatIsoDate(occurrence.start, locale, {
                              month: "short",
                            })}
                            title={event.title[locale]}
                            place={[city?.name[locale], event.venue?.[locale]]
                              .filter(Boolean)
                              .join(", ")}
                            kind={ev.categories[event.category]}
                            region={city?.region ?? "centre"}
                            image={image ?? null}
                          />
                        );
                      })}
                    </div>
                  )}
                </section>
              ))
            )}
            {results.length > 0 && suggestions.length > 0 ? (
              <div data-testid="events-few" className="s-card mt-5 p-4">
                <p className="font-semibold">
                  {results.length === 1
                    ? f.suggest.fewOne
                    : fmt(f.suggest.few, { n: results.length })}
                </p>
                <p className="s-sm s-mut mt-1">{f.suggest.hint}</p>
                {suggestionChips}
              </div>
            ) : null}
            {view === "calendar" ? null : (
              <div className="mt-5">
                {totalPages > 1 ? (
                  <p className="s-sm s-mut mb-2 text-center">
                    {fmt(dict.pagination.range, {
                      from: (page - 1) * PAGE_SIZE + 1,
                      to: (page - 1) * PAGE_SIZE + visible.length,
                      total: results.length,
                    })}
                  </p>
                ) : null}
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  anchor="events-results"
                  labels={dict.pagination}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={sheetRef}
        aria-label={t.filters}
        onClose={() => setSheet(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSheet(false);
        }}
        className="mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none rounded-t-2xl border-0 bg-[var(--s-card)] p-0 text-[var(--s-txt)] backdrop:bg-[rgba(11,30,59,.45)]"
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--s-sb)] pl-4">
          <span className="s-h3">{t.filters}</span>
          <button
            type="button"
            className="s-ib"
            aria-label={t.close}
            onClick={() => setSheet(false)}
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto p-4">{filterPanel}</div>
        <div className="sticky bottom-0 flex gap-2 border-t border-[var(--s-sb)] bg-[var(--s-card)] p-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          <button type="button" className="s-btn2 flex-1" onClick={resetAll}>
            {f.reset}
          </button>
          <button
            type="button"
            className="s-btn flex-[2]"
            onClick={() => setSheet(false)}
          >
            {results.length === 1
              ? t.showOne
              : fmt(t.show, { n: results.length })}
          </button>
        </div>
      </dialog>
    </>
  );
}
