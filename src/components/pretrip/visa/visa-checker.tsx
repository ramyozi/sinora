"use client";

import { useId, useMemo, useState } from "react";
import {
  CircleCheck,
  CircleHelp,
  ExternalLink,
  FileWarning,
  Minus,
  Plane,
  Plus,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  COUNTRIES,
  OTHER_COUNTRY,
  TRIP_PURPOSES,
  VISA_RULES_SOURCES,
  checkVisa,
  type TripPurpose,
  type VisaCheckResult,
} from "@/data/pretrip/visa-rules";
import { cn } from "@/lib/cn";

const DEFAULT_COUNTRY: Record<Locale, string> = {
  fr: "FR",
  en: "GB",
  zh: OTHER_COUNTRY,
};

const MAX_DAYS = 180;

function formatDate(iso: string, locale: Locale): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Vérificateur « Ai-je besoin d'un visa ? » : réponse immédiate à partir de la
// nationalité, de la durée, du motif et de l'itinéraire.
export function VisaChecker({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.visa.checker;
  const id = useId();
  const [country, setCountry] = useState(DEFAULT_COUNTRY[locale]);
  const [days, setDays] = useState(14);
  const [purpose, setPurpose] = useState<TripPurpose>("tourism");
  const [onward, setOnward] = useState(false);

  const countries = useMemo(
    () =>
      [...COUNTRIES].sort((a, b) =>
        a.name[locale].localeCompare(b.name[locale], locale),
      ),
    [locale],
  );

  const result = checkVisa({
    country,
    days,
    purpose,
    onwardThirdCountry: onward,
  });

  const setDaysClamped = (value: number) =>
    setDays(Math.min(MAX_DAYS, Math.max(1, Math.round(value) || 1)));

  return (
    <div className="rounded-card border-border bg-surface overflow-hidden border shadow-sm">
      <div className="grid lg:grid-cols-[1fr_1.1fr]">
        <form
          className="space-y-6 p-5 sm:p-7"
          onSubmit={(event) => event.preventDefault()}
          aria-describedby={`${id}-result`}
        >
          <div>
            <label
              htmlFor={`${id}-country`}
              className="text-foreground text-sm font-medium"
            >
              {t.nationality}
            </label>
            <select
              id={`${id}-country`}
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="border-border bg-background text-foreground focus-visible:ring-accent mt-2 w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2"
            >
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name[locale]}
                </option>
              ))}
              <option value={OTHER_COUNTRY}>{t.otherNationality}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor={`${id}-days`}
              className="text-foreground text-sm font-medium"
            >
              {t.days}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDaysClamped(days - 1)}
                aria-label={t.fewerDays}
                className="border-border bg-background text-foreground hover:bg-surface-muted grid size-10 place-items-center rounded-xl border"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <input
                id={`${id}-days`}
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_DAYS}
                value={days}
                onChange={(event) => setDaysClamped(Number(event.target.value))}
                className="border-border bg-background text-foreground focus-visible:ring-accent w-20 rounded-xl border px-3 py-2 text-center text-sm tabular-nums focus:outline-none focus-visible:ring-2"
              />
              <button
                type="button"
                onClick={() => setDaysClamped(days + 1)}
                aria-label={t.moreDays}
                className="border-border bg-background text-foreground hover:bg-surface-muted grid size-10 place-items-center rounded-xl border"
              >
                <Plus className="size-4" aria-hidden />
              </button>
              <span className="text-muted text-sm">{t.daysUnit}</span>
            </div>
          </div>

          <fieldset>
            <legend className="text-foreground text-sm font-medium">
              {t.purpose}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TRIP_PURPOSES.map((p) => (
                <label
                  key={p}
                  className={cn(
                    "has-[:focus-visible]:ring-accent cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors has-[:focus-visible]:ring-2",
                    p === purpose
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-surface-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-purpose`}
                    value={p}
                    checked={p === purpose}
                    onChange={() => setPurpose(p)}
                    className="sr-only"
                  />
                  {t.purposes[p]}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={onward}
              onChange={(event) => setOnward(event.target.checked)}
              className="mt-0.5 size-4 accent-[var(--color-accent)]"
            />
            <span>
              <span className="text-foreground block text-sm font-medium">
                {t.onward}
              </span>
              <span className="text-muted block text-xs">{t.onwardHint}</span>
            </span>
          </label>
        </form>

        <div
          id={`${id}-result`}
          aria-live="polite"
          className="border-border bg-surface-muted/60 border-t p-5 sm:p-7 lg:border-t-0 lg:border-l"
        >
          <VisaResult result={result} locale={locale} dict={dict} />
          <div className="border-border text-muted mt-6 space-y-1.5 border-t pt-4 text-xs">
            <p>{t.hongKong}</p>
            <p>
              {t.sources}{" "}
              <a
                href={VISA_RULES_SOURCES.visaFree30.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground inline-flex items-center gap-1 underline underline-offset-2"
              >
                {t.sourceMfa}
                <ExternalLink className="size-3" aria-hidden />
              </a>
              {" · "}
              <a
                href={VISA_RULES_SOURCES.transit240.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground inline-flex items-center gap-1 underline underline-offset-2"
              >
                {t.sourceNia}
                <ExternalLink className="size-3" aria-hidden />
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function VisaResult({
  result,
  locale,
  dict,
}: {
  result: VisaCheckResult;
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.visa.checker;

  if (result.kind === "visaFree30") {
    return (
      <ResultBlock
        tone="ok"
        icon={<CircleCheck className="size-6" aria-hidden />}
        title={t.results.visaFree30.title}
        lines={[
          t.results.visaFree30.detail.replace(
            "{date}",
            formatDate(result.until, locale),
          ),
          t.results.visaFree30.passport,
        ]}
      />
    );
  }
  if (result.kind === "transit240") {
    return (
      <ResultBlock
        tone="info"
        icon={<Plane className="size-6" aria-hidden />}
        title={t.results.transit240.title}
        lines={[t.results.transit240.detail, t.results.transit240.ports]}
      />
    );
  }
  if (result.kind === "visaRequired") {
    return (
      <ResultBlock
        tone="warn"
        icon={<FileWarning className="size-6" aria-hidden />}
        title={t.results.visaRequired.title.replace("{type}", result.visaType)}
        lines={[
          t.results.visaRequired.reasons[result.reason],
          t.results.visaRequired.next,
        ]}
        action={{ href: "#documents", label: t.results.visaRequired.cta }}
      />
    );
  }
  return (
    <ResultBlock
      tone="neutral"
      icon={<CircleHelp className="size-6" aria-hidden />}
      title={t.results.unknown.title}
      lines={[t.results.unknown.detail]}
    />
  );
}

const TONES = {
  ok: "text-emerald-700 dark:text-emerald-400",
  info: "text-sky-700 dark:text-sky-400",
  warn: "text-amber-700 dark:text-amber-400",
  neutral: "text-muted",
} as const;

function ResultBlock({
  tone,
  icon,
  title,
  lines,
  action,
}: {
  tone: keyof typeof TONES;
  icon: React.ReactNode;
  title: string;
  lines: string[];
  action?: { href: string; label: string };
}) {
  return (
    <div>
      <div className={cn("flex items-center gap-3", TONES[tone])}>
        {icon}
        <p className="text-lg font-semibold tracking-tight">{title}</p>
      </div>
      <ul className="text-foreground mt-3 space-y-2 text-sm">
        {lines.map((line) => (
          <li key={line} className="text-pretty">
            {line}
          </li>
        ))}
      </ul>
      {action ? (
        <a
          href={action.href}
          className="text-accent mt-4 inline-flex text-sm font-medium underline-offset-4 hover:underline"
        >
          {action.label}
        </a>
      ) : null}
    </div>
  );
}
