import type { Locale } from "@/i18n/config";

/** Remplace les variables `{nom}` d'un gabarit de traduction. */
export function fmt(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

const INTL_LOCALE: Record<Locale, string> = {
  fr: "fr-FR",
  en: "en-GB",
  zh: "zh-CN",
};

/**
 * Formate une date ISO yyyy-mm-dd sans decalage de fuseau : la date est
 * interpretee et affichee en UTC, ce qui garde le jour calendaire intact.
 */
export function formatIsoDate(
  iso: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

/** Date du jour cote navigateur, au format yyyy-mm-dd (fuseau local). */
export function localTodayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Ecart en jours entre deux dates ISO (b - a). */
export function diffDays(a: string, b: string): number {
  return Math.round(
    (Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000,
  );
}

export type TripPhase =
  | { kind: "undated" }
  | { kind: "future"; daysLeft: number }
  | { kind: "ongoing"; day: number; total: number }
  | { kind: "past" };

/** Situe un voyage par rapport a la date du jour. */
export function tripPhase(
  dates: { start: string | null; end: string | null },
  today: string,
): TripPhase {
  if (!dates.start) return { kind: "undated" };
  const end = dates.end ?? dates.start;
  if (today < dates.start)
    return { kind: "future", daysLeft: diffDays(today, dates.start) };
  if (today > end) return { kind: "past" };
  return {
    kind: "ongoing",
    day: diffDays(dates.start, today) + 1,
    total: diffDays(dates.start, end) + 1,
  };
}

/** Plage de dates courte (« 15 janv. - 20 févr. »), sans annee. */
export function formatDateRange(
  start: string,
  end: string,
  locale: Locale,
): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const s = formatIsoDate(start, locale, opts);
  return start === end ? s : `${s} - ${formatIsoDate(end, locale, opts)}`;
}
