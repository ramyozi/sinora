import type { Locale } from "@/i18n/config";
import type { SinoraEvent } from "@/data/events";
import { escapeText, foldLine } from "@/features/travel-journal/lib/ics";

// Flux iCalendar d'abonnement à l'agenda d'une ville (ou de toute la Chine).
// Les agendas le relisent environ une fois par jour : un événement corrigé
// (date estimée puis confirmée) est mis à jour chez l'abonné, car son UID ne
// dépend que du slug et de l'année de l'occurrence, pas de ses dates.

const CRLF = "\r\n";
const DOMAIN = "sinora.ramzibenmansour.com";

export const FEED_DAYS = 365;

const ESTIMATED: Record<Locale, string> = {
  fr: "date estimée",
  en: "estimated date",
  zh: "日期为预估",
};

export interface FeedInput {
  name: string;
  events: SinoraEvent[];
  locale: Locale;
  /** Date du jour AAAA-MM-JJ : seules les occurrences pas encore finies. */
  today: string;
  siteUrl: string;
  cityName: (slug: string) => string;
  now?: Date;
}

const compact = (date: string) => date.replace(/-/g, "");

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function stamp(now: Date): string {
  return now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** UID stable : slug, année, et rang dans l'année s'il y en a plusieurs. */
export function occurrenceUid(
  slug: string,
  starts: string[],
  start: string,
): string {
  const year = start.slice(0, 4);
  const rank = starts
    .filter((s) => s.startsWith(year))
    .sort()
    .indexOf(start);
  return `${slug}-${year}${rank > 0 ? `-${rank + 1}` : ""}@${DOMAIN}`;
}

export function buildEventFeed(input: FeedInput): string {
  const { locale, today } = input;
  const until = addDays(today, FEED_DAYS);
  const dtstamp = stamp(input.now ?? new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sinora//Agenda//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(input.name)}`,
    "X-WR-TIMEZONE:Asia/Shanghai",
    "REFRESH-INTERVAL;VALUE=DURATION:P1D",
    "X-PUBLISHED-TTL:P1D",
  ];

  const rows = input.events
    .flatMap((event) =>
      event.occurrences
        .filter((o) => o.end >= today && o.start <= until)
        .map((o) => ({ event, o })),
    )
    .sort(
      (a, b) =>
        a.o.start.localeCompare(b.o.start) ||
        a.event.slug.localeCompare(b.event.slug),
    );

  for (const { event, o } of rows) {
    const url = `${input.siteUrl}/${locale}/events/${event.slug}`;
    const title = o.estimated
      ? `${event.title[locale]} (${ESTIMATED[locale]})`
      : event.title[locale];
    const place = [event.venue?.[locale], input.cityName(event.citySlug)]
      .filter(Boolean)
      .join(", ");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${occurrenceUid(
        event.slug,
        event.occurrences.map((x) => x.start),
        o.start,
      )}`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compact(o.start)}`,
      `DTEND;VALUE=DATE:${compact(addDays(o.end, 1))}`,
      `SUMMARY:${escapeText(title)}`,
      `DESCRIPTION:${escapeText(`${event.summary[locale]}\n\n${url}`)}`,
      `URL:${url}`,
      "TRANSP:TRANSPARENT",
    );
    if (place) lines.push(`LOCATION:${escapeText(place)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join(CRLF) + CRLF;
}
