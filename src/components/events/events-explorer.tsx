"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  CalendarRange,
  Filter,
  MapPin,
  Radar,
  Search,
  X,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { EventCategory, EventCrowd, SinoraEvent } from "@/data/events";
import {
  EVENT_SORTS,
  ONGOING_GROUP,
  applyRelaxation,
  filterEntries,
  filterRelaxations,
  groupByMonth,
  occurrenceStatus,
  selectOccurrences,
  sortEntries,
  type EventFilterState,
  type EventSort,
  type FilterRelaxation,
} from "@/data/events/filters";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { useUrlFilters } from "@/lib/url-filters";
import { clampPage, pageSlice } from "@/lib/pagination";
import { Pagination } from "@/components/ui/pagination";
import { haversineKm } from "@/lib/geo";
import { fmt, formatIsoDate } from "@/lib/format";
import { useToday } from "@/components/trip/trip-phase";
import { isIsoDate } from "@/features/travel-journal/lib/day-plan";
import { EventCard } from "./event-card";

/** Cartes affichées par lot. */
const PAGE_SIZE = 24;
/** En dessous, la liste propose aussi des pistes pour en voir davantage. */
const FEW_RESULTS = 3;

interface Props {
  events: SinoraEvent[];
  cityBySlug: Record<string, City>;
  imageBySlug: Record<string, WikiLeadImage | null>;
  /** Date du rendu serveur, utilisee avant que le navigateur ne donne la sienne. */
  serverToday: string;
  locale: Locale;
  dict: Dictionary;
}

const CROWDS: EventCrowd[] = ["calme", "modere", "dense", "extreme"];
const RADII = [50, 100, 200, 300];

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
    active
      ? "border-accent bg-accent/10 text-accent"
      : "border-border bg-surface text-foreground hover:border-accent/40"
  }`;

const field =
  "h-9 rounded-lg border border-border bg-background px-2.5 text-sm text-foreground focus:border-accent focus:outline-none";

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

export function EventsExplorer({
  events,
  cityBySlug,
  imageBySlug,
  serverToday,
  locale,
  dict,
}: Props) {
  const ev = dict.events;
  const f = ev.filters;
  const url = useUrlFilters();
  const today = useToday() ?? serverToday;
  const [query, setLocalQuery] = useState("");
  // Une recherche qui change ramène à la première page.
  const setQuery = (value: string) => {
    if (url.get("page")) url.setMany({});
    setLocalQuery(value);
  };

  // Etat lu depuis l'URL : partageable, et back/forward fonctionnent.
  // "category" et "city" restent compatibles avec les anciens liens.
  const radiusParam = Number(url.get("radius"));
  const sortParam = url.get("sort") as EventSort | null;
  const state: EventFilterState = {
    query,
    categories: url.getList("category") as EventCategory[],
    cities: url.getList("city"),
    crowds: url.getList("crowd") as EventCrowd[],
    // Dates invalides dans l'URL ignorees plutot que de vider les resultats.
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

  const base = useMemo(
    () => selectOccurrences(events, today, state.from, state.to),
    [events, today, state.from, state.to],
  );
  const results = sortEntries(
    filterEntries(base, state, { distanceKm }),
    state.sort,
    (e) => e.title[locale],
  );
  // Pagination : la liste complète (plus de 130 cartes) rendait la page
  // interminable. Le numéro de page vit dans l'URL ; changer un filtre
  // ramène à la première page (useUrlFilters).
  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const page = clampPage(url.get("page"), totalPages);
  const visible = pageSlice(results, page, PAGE_SIZE);
  const groups =
    state.sort === "date"
      ? groupByMonth(visible, today)
      : [{ month: "", entries: visible }];

  // Quand la liste est vide ou presque (une ville sur un mois précis) :
  // pistes d'assouplissement avec leur nombre de résultats, calculé sur le
  // même moteur que la liste. Une piste n'est gardée que si elle en apporte
  // davantage.
  const sparse = results.length < FEW_RESULTS;
  const suggestions = !sparse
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
        .filter((s) => s.count > results.length);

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

  const suggestionChips = suggestions.length > 0 && (
    <ul className="mt-4 flex flex-wrap justify-center gap-2">
      {suggestions.map(({ relaxation, count }) => (
        <li key={relaxation.kind}>
          <button
            type="button"
            onClick={() => applySuggestion(relaxation)}
            className={chip(false)}
          >
            {suggestionLabel(relaxation)}
            <span className="text-muted ml-1.5">
              {count === 1 ? f.resultsOne : fmt(f.results, { n: count })}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  const categories = useMemo(
    () => Array.from(new Set(events.map((e) => e.category))),
    [events],
  );
  const cityOptions = useMemo(
    () =>
      Object.values(cityBySlug)
        .filter((c) => !state.cities.includes(c.slug))
        .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale)),
    [cityBySlug, state.cities, locale],
  );
  const months = useMemo(() => {
    const out: string[] = [];
    const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
    for (let i = 0; i < 6; i++) {
      out.push(d.toISOString().slice(0, 7));
      d.setUTCMonth(d.getUTCMonth() + 1);
    }
    return out;
  }, [today]);

  function setMonth(month: string) {
    const start = `${month}-01`;
    const endDate = new Date(`${start}T00:00:00Z`);
    endDate.setUTCMonth(endDate.getUTCMonth() + 1);
    endDate.setUTCDate(0);
    const end = endDate.toISOString().slice(0, 10);
    const active = state.from === start && state.to === end;
    url.setMany({ from: active ? null : start, to: active ? null : end });
  }

  function statusOf(occ: { start: string; end: string }) {
    const s = occurrenceStatus(occ, today);
    if (s.kind === "ongoing") {
      return {
        ongoing: true,
        label:
          s.daysLeft === 0
            ? f.status.lastDay
            : fmt(f.status.ongoing, { n: s.daysLeft }),
      };
    }
    if (s.kind === "upcoming") {
      if (s.inDays > 30) return null;
      return {
        ongoing: false,
        label:
          s.inDays === 0
            ? f.status.today
            : s.inDays === 1
              ? f.status.tomorrow
              : fmt(f.status.inDays, { n: s.inDays }),
      };
    }
    return null;
  }

  const hasFilters =
    Boolean(query) ||
    state.categories.length > 0 ||
    state.cities.length > 0 ||
    state.crowds.length > 0 ||
    Boolean(state.from || state.to) ||
    state.sort !== "date";

  function resetAll() {
    url.reset(["category", "city", "crowd", "from", "to", "radius", "sort"]);
    setQuery("");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-card border-border bg-surface space-y-4 border p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-muted flex items-center gap-2 text-xs tracking-wide uppercase">
            <Filter className="text-accent size-3.5" />
            {ev.filterTitle}
          </div>
          <div className="flex items-center gap-3">
            <span
              className="text-foreground text-sm font-medium"
              aria-live="polite"
            >
              {results.length === 1
                ? f.resultsOne
                : fmt(f.results, { n: results.length })}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="text-accent inline-flex items-center gap-1 text-xs font-medium hover:underline"
              >
                <X className="size-3.5" />
                {f.reset}
              </button>
            )}
          </div>
        </div>

        <label className="relative block">
          <Search className="text-muted absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ev.searchPlaceholder}
            aria-label={ev.searchPlaceholder}
            className="border-border bg-surface text-foreground placeholder:text-muted hover:border-accent/40 focus:border-accent h-10 w-full appearance-none rounded-full border pr-4 pl-10 text-sm transition-colors focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          />
        </label>

        {/* Dates : mois en un clic ou plage libre. */}
        <fieldset className="space-y-2">
          <legend className="text-muted mb-2 inline-flex items-center gap-1.5 text-xs font-medium">
            <CalendarRange className="size-3.5" />
            {f.dates}
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => url.setMany({ from: null, to: null })}
              className={chip(!state.from && !state.to)}
            >
              {f.upcoming}
            </button>
            {months.map((m) => {
              const end = new Date(`${m}-01T00:00:00Z`);
              end.setUTCMonth(end.getUTCMonth() + 1);
              end.setUTCDate(0);
              const active =
                state.from === `${m}-01` &&
                state.to === end.toISOString().slice(0, 10);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonth(m)}
                  className={chip(active)}
                >
                  {formatIsoDate(`${m}-01`, locale, {
                    month: "short",
                    year: "2-digit",
                  })}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-muted flex items-center gap-1.5 text-xs">
              {f.from}
              <input
                type="date"
                value={state.from ?? ""}
                onChange={(e) => url.setMany({ from: e.target.value || null })}
                className={field}
              />
            </label>
            <label className="text-muted flex items-center gap-1.5 text-xs">
              {f.to}
              <input
                type="date"
                value={state.to ?? ""}
                min={state.from ?? undefined}
                onChange={(e) => url.setMany({ to: e.target.value || null })}
                className={field}
              />
            </label>
          </div>
        </fieldset>

        {/* Types : selection multiple. */}
        <fieldset>
          <legend className="text-muted mb-2 text-xs font-medium">
            {f.categories}
          </legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={state.categories.includes(c)}
                onClick={() =>
                  url.setMany({ category: toggle(state.categories, c) })
                }
                className={chip(state.categories.includes(c))}
              >
                {ev.categories[c]}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Villes et rayon autour. */}
        <fieldset>
          <legend className="text-muted mb-2 inline-flex items-center gap-1.5 text-xs font-medium">
            <MapPin className="size-3.5" />
            {f.cities}
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            {state.cities.map((slug) => {
              const name = cityBySlug[slug]?.name[locale] ?? slug;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() =>
                    url.setMany({ city: toggle(state.cities, slug) })
                  }
                  aria-label={fmt(f.remove, { label: name })}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium"
                >
                  {name}
                  <X className="size-3" />
                </button>
              );
            })}
            <label>
              <span className="sr-only">{f.addCity}</span>
              <select
                value=""
                onChange={(e) =>
                  e.target.value &&
                  url.setMany({ city: [...state.cities, e.target.value] })
                }
                className={field}
              >
                <option value="">{f.addCity}</option>
                {cityOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name[locale]}
                  </option>
                ))}
              </select>
            </label>
            {state.cities.length > 0 && (
              <label className="text-muted inline-flex items-center gap-1.5 text-xs">
                <Radar className="size-3.5" />
                {f.radius}
                <select
                  value={state.radiusKm ?? ""}
                  onChange={(e) =>
                    url.setMany({ radius: e.target.value || null })
                  }
                  className={field}
                >
                  <option value="">{f.cityOnly}</option>
                  {RADII.map((r) => (
                    <option key={r} value={r}>
                      {r} km
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </fieldset>

        <div className="border-border flex flex-wrap items-end justify-between gap-4 border-t pt-4">
          <fieldset>
            <legend className="text-muted mb-2 text-xs font-medium">
              {f.crowds}
            </legend>
            <div className="flex flex-wrap gap-2">
              {CROWDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={state.crowds.includes(c)}
                  onClick={() =>
                    url.setMany({ crowd: toggle(state.crowds, c) })
                  }
                  className={chip(state.crowds.includes(c))}
                >
                  {ev.crowdLabels[c]}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="text-muted inline-flex items-center gap-1.5 text-xs">
            <ArrowDownUp className="size-3.5" />
            {f.sort}
            <select
              value={state.sort}
              onChange={(e) =>
                url.setMany({
                  sort: e.target.value === "date" ? null : e.target.value,
                })
              }
              className={field}
            >
              {EVENT_SORTS.map((s) => (
                <option key={s} value={s}>
                  {f.sorts[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-card border-border bg-surface border p-6 text-center sm:p-10">
          <p className="text-foreground font-medium">
            {hasFilters ? f.suggest.title : ev.empty}
          </p>
          {hasFilters && (
            <>
              <p className="text-muted mt-1 text-sm">
                {suggestions.length > 0 ? f.suggest.hint : f.suggest.none}
              </p>
              {suggestionChips}
            </>
          )}
        </div>
      ) : (
        <div id="events-results" className="scroll-mt-24 space-y-8">
          {totalPages > 1 && (
            <p className="text-muted text-sm">
              {fmt(dict.pagination.range, {
                from: (page - 1) * PAGE_SIZE + 1,
                to: (page - 1) * PAGE_SIZE + visible.length,
                total: results.length,
              })}
            </p>
          )}
          {groups.map((group) => (
            <section key={group.month || "all"} className="space-y-4">
              {group.month && (
                <h2 className="text-foreground text-lg font-semibold first-letter:uppercase">
                  {group.month === ONGOING_GROUP
                    ? f.ongoingGroup
                    : formatIsoDate(`${group.month}-01`, locale, {
                        month: "long",
                        year: "numeric",
                      })}
                </h2>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.entries.map(({ event, occurrence }) => (
                  <EventCard
                    key={`${event.slug}-${occurrence.start}`}
                    event={event}
                    occurrence={occurrence}
                    city={cityBySlug[event.citySlug]}
                    image={imageBySlug[event.slug] ?? null}
                    locale={locale}
                    dict={dict}
                    status={statusOf(occurrence)}
                  />
                ))}
              </div>
            </section>
          ))}
          <Pagination
            page={page}
            totalPages={totalPages}
            anchor="events-results"
            labels={dict.pagination}
          />
          {suggestions.length > 0 && (
            <div
              data-testid="events-few"
              className="rounded-card border-border bg-surface border p-6 text-center"
            >
              <p className="text-foreground font-medium">
                {results.length === 1
                  ? f.suggest.fewOne
                  : fmt(f.suggest.few, { n: results.length })}
              </p>
              <p className="text-muted mt-1 text-sm">{f.suggest.hint}</p>
              {suggestionChips}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
