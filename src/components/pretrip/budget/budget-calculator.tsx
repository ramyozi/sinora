"use client";

import { useId, useMemo, useState } from "react";
import { CalendarDays, ExternalLink, Minus, Plus } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getAllCities, getCityBySlug } from "@/data/cities";
import type { PricingTier } from "@/data/routes/pricing";
import { styleConfig } from "@/data/routes/style";
import {
  BUDGET_LINES,
  EUR_TO_CNY,
  RANGE_HIGH,
  RANGE_LOW,
  RATE_DATE,
  RATE_SOURCE_URL,
  TRAVELERS_FOR_PROFILE,
  estimateBudget,
  roundBudget,
  toEuros,
  type BudgetLine,
} from "@/data/pretrip/budget-calculator";
import { useNextTrip } from "@/features/prep/hooks";
import { daysBetween } from "@/features/prep/lib";
import { cn } from "@/lib/cn";

const TIERS: PricingTier[] = ["eco", "comfort", "luxury"];

const LINE_COLORS: Record<BudgetLine, string> = {
  lodging: "bg-accent",
  food: "bg-gold",
  activities: "bg-jade",
  localTransport: "bg-sky-600 dark:bg-sky-400",
  trains: "bg-foreground/60",
};

function Stepper({
  id,
  label,
  value,
  min,
  max,
  onChange,
  unit,
  lessLabel,
  moreLabel,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  unit: string;
  lessLabel: string;
  moreLabel: string;
}) {
  const clamp = (v: number) =>
    Math.min(max, Math.max(min, Math.round(v) || min));
  return (
    <div>
      <label htmlFor={id} className="text-foreground text-sm font-medium">
        {label}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(clamp(value - 1))}
          aria-label={lessLabel}
          className="border-border bg-background text-foreground hover:bg-surface-muted grid size-10 place-items-center rounded-xl border"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(event) => onChange(clamp(Number(event.target.value)))}
          className="border-border bg-background text-foreground focus-visible:ring-accent w-16 rounded-xl border px-2 py-2 text-center text-sm tabular-nums focus:outline-none focus-visible:ring-2"
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + 1))}
          aria-label={moreLabel}
          className="border-border bg-background text-foreground hover:bg-surface-muted grid size-10 place-items-center rounded-xl border"
        >
          <Plus className="size-4" aria-hidden />
        </button>
        <span className="text-muted text-sm">{unit}</span>
      </div>
    </div>
  );
}

// Calculateur de budget sur place, en euros et en yuans.
export function BudgetCalculator({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.budget.calculator;
  const id = useId();
  const cities = useMemo(
    () =>
      [...getAllCities()].sort((a, b) =>
        a.name[locale].localeCompare(b.name[locale], locale),
      ),
    [locale],
  );
  const [citySlug, setCitySlug] = useState("pekin");
  const [days, setDays] = useState(10);
  const [tier, setTier] = useState<PricingTier>("comfort");
  const [travelers, setTravelers] = useState(1);
  const [trainTrips, setTrainTrips] = useState(2);
  const { trip } = useNextTrip();

  const city = getCityBySlug(citySlug) ?? cities[0];
  const estimate = estimateBudget({ city, days, tier, travelers, trainTrips });

  const eur = (cny: number) =>
    `${roundBudget(toEuros(cny)).toLocaleString(locale)} €`;
  const cnyText = (cny: number) =>
    `${roundBudget(cny).toLocaleString(locale)} ¥`;

  const applyTrip = () => {
    if (!trip) return;
    if (trip.cities[0] && getCityBySlug(trip.cities[0])) {
      setCitySlug(trip.cities[0]);
    }
    if (trip.dates.start && trip.dates.end) {
      setDays(
        Math.max(
          1,
          Math.min(60, daysBetween(trip.dates.start, trip.dates.end) + 1),
        ),
      );
    }
    setTier(styleConfig[trip.style]?.tier ?? "comfort");
    setTravelers(TRAVELERS_FOR_PROFILE[trip.profile] ?? 1);
    setTrainTrips(Math.max(0, trip.cities.length - 1));
  };

  return (
    <div className="rounded-card border-border bg-surface overflow-hidden border shadow-sm">
      {trip && (
        <div className="border-border bg-surface-muted/60 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-sm sm:px-7">
          <span className="text-foreground inline-flex items-center gap-2">
            <CalendarDays className="text-accent size-4" aria-hidden />
            {t.tripFound.replace("{trip}", trip.name)}
          </span>
          <button
            type="button"
            onClick={applyTrip}
            className="bg-foreground text-background rounded-full px-3.5 py-1.5 text-xs font-semibold hover:opacity-90"
          >
            {t.useTrip}
          </button>
        </div>
      )}
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        <form
          className="space-y-6 p-5 sm:p-7"
          onSubmit={(event) => event.preventDefault()}
        >
          <div>
            <label
              htmlFor={`${id}-city`}
              className="text-foreground text-sm font-medium"
            >
              {t.city}
            </label>
            <select
              id={`${id}-city`}
              value={city.slug}
              onChange={(event) => setCitySlug(event.target.value)}
              className="border-border bg-background text-foreground focus-visible:ring-accent mt-2 w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2"
            >
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name[locale]}
                </option>
              ))}
            </select>
            <p className="text-muted mt-1.5 text-xs">{t.cityHint}</p>
          </div>

          <fieldset>
            <legend className="text-foreground text-sm font-medium">
              {t.style}
            </legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {TIERS.map((value) => (
                <label
                  key={value}
                  className={cn(
                    "has-[:focus-visible]:ring-accent cursor-pointer rounded-xl border px-1.5 py-2.5 text-center text-[13px] transition-colors has-[:focus-visible]:ring-2 sm:px-3 sm:text-sm",
                    value === tier
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-surface-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-tier`}
                    value={value}
                    checked={value === tier}
                    onChange={() => setTier(value)}
                    className="sr-only"
                  />
                  <span className="block font-medium">{t.tiers[value]}</span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[11px]",
                      value === tier ? "opacity-90" : "text-muted",
                    )}
                  >
                    {t.tierHints[value]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <Stepper
              id={`${id}-days`}
              label={t.days}
              value={days}
              min={1}
              max={60}
              onChange={setDays}
              unit={t.daysUnit}
              lessLabel={t.less}
              moreLabel={t.more}
            />
            <Stepper
              id={`${id}-travelers`}
              label={t.travelers}
              value={travelers}
              min={1}
              max={8}
              onChange={setTravelers}
              unit={t.travelersUnit}
              lessLabel={t.less}
              moreLabel={t.more}
            />
            <Stepper
              id={`${id}-trains`}
              label={t.trains}
              value={trainTrips}
              min={0}
              max={12}
              onChange={setTrainTrips}
              unit={t.trainsUnit}
              lessLabel={t.less}
              moreLabel={t.more}
            />
          </div>
        </form>

        <div
          aria-live="polite"
          className="border-border bg-surface-muted/60 border-t p-5 sm:p-7 lg:border-t-0 lg:border-l"
        >
          <p className="text-muted text-sm">{t.perPerson}</p>
          <p className="text-foreground mt-1 text-4xl font-semibold tracking-tight tabular-nums">
            {eur(estimate.perPerson)}
          </p>
          <p className="text-muted mt-1 text-sm tabular-nums">
            {t.range
              .replace("{low}", eur(estimate.perPerson * RANGE_LOW))
              .replace("{high}", eur(estimate.perPerson * RANGE_HIGH))}
            {" · "}
            {cnyText(estimate.perPerson)}
          </p>
          {travelers > 1 && (
            <p className="text-foreground mt-1 text-sm font-medium tabular-nums">
              {t.groupTotal
                .replace("{n}", String(travelers))
                .replace("{amount}", eur(estimate.total))}
            </p>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="bg-surface rounded-xl px-3 py-2">
              <dt className="text-muted text-xs">{t.perDay}</dt>
              <dd className="text-foreground font-semibold tabular-nums">
                {eur(estimate.perPersonPerDay)}
              </dd>
            </div>
            <div className="bg-surface rounded-xl px-3 py-2">
              <dt className="text-muted text-xs">{t.perNight}</dt>
              <dd className="text-foreground font-semibold tabular-nums">
                {eur(estimate.lodgingPerNight)}
              </dd>
            </div>
          </dl>

          <div
            className="bg-surface mt-6 flex h-3 overflow-hidden rounded-full"
            aria-hidden
          >
            {BUDGET_LINES.map((line) =>
              estimate.lines[line] > 0 ? (
                <div
                  key={line}
                  className={cn("h-full", LINE_COLORS[line])}
                  style={{
                    width: `${(estimate.lines[line] / estimate.total) * 100}%`,
                  }}
                />
              ) : null,
            )}
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {BUDGET_LINES.map((line) => (
              <li
                key={line}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-foreground inline-flex items-center gap-2">
                  <span
                    className={cn("size-2.5 rounded-full", LINE_COLORS[line])}
                    aria-hidden
                  />
                  {t.lines[line]}
                </span>
                <span className="text-muted tabular-nums">
                  {eur(estimate.lines[line] / travelers)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-border text-muted mt-6 space-y-1.5 border-t pt-4 text-xs">
            <p>{t.excluded}</p>
            <p>
              {t.rate
                .replace(
                  "{rate}",
                  EUR_TO_CNY.toLocaleString(locale, {
                    maximumFractionDigits: 2,
                  }),
                )
                .replace(
                  "{date}",
                  new Date(`${RATE_DATE}T12:00:00Z`).toLocaleDateString(
                    locale,
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  ),
                )}{" "}
              <a
                href={RATE_SOURCE_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground inline-flex items-center gap-1 underline underline-offset-2"
              >
                {t.rateSource}
                <ExternalLink className="size-3" aria-hidden />
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
