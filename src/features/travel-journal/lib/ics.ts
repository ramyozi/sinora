// Export du programme d'un voyage au format iCalendar (RFC 5545), lisible
// par Google Agenda, Apple Calendrier et Outlook. Les horaires sont exprimes
// dans le fuseau de la Chine (Asia/Shanghai, UTC+8 toute l'annee).

export interface IcsDay {
  date: string;
  title: string;
}

export interface IcsItem {
  id: string;
  date: string;
  label: string;
  startTime: string | null;
  endTime: string | null;
  note: string;
  location: string | null;
}

export interface IcsAllDay {
  id: string;
  start: string;
  /** Inclusif, comme dans le reste de l'app. */
  end: string;
  title: string;
  location: string | null;
}

export interface IcsInput {
  calendarName: string;
  days: IcsDay[];
  items: IcsItem[];
  /** Evenements epingles, affiches sur toute leur duree. */
  events?: IcsAllDay[];
  /** Horodatage de generation, injectable pour les tests. */
  now?: Date;
}

const TZID = "Asia/Shanghai";
const CRLF = "\r\n";

/** Echappe un texte selon RFC 5545 (antislash, virgule, point-virgule, retour ligne). */
export function escapeText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Replie une ligne a 75 octets, en coupant sans casser un caractere UTF-8. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join(`${CRLF} `);
}

const compactDate = (date: string) => date.replace(/-/g, "");

function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function localDateTime(date: string, time: string): string {
  return `${compactDate(date)}T${time.replace(":", "")}00`;
}

function plusOneHour(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const total = Math.min(h * 60 + m + 60, 23 * 60 + 59);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function stamp(now: Date): string {
  return now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

export function buildIcs(input: IcsInput): string {
  const dtstamp = stamp(input.now ?? new Date());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sinora//Programme de voyage//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(input.calendarName)}`,
    `X-WR-TIMEZONE:${TZID}`,
    "BEGIN:VTIMEZONE",
    `TZID:${TZID}`,
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0800",
    "TZOFFSETTO:+0800",
    "TZNAME:CST",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];

  const allDay = (
    uid: string,
    start: string,
    endInclusive: string,
    summary: string,
    location: string | null,
    description?: string,
  ) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}@sinora`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${compactDate(start)}`,
      `DTEND;VALUE=DATE:${compactDate(nextDay(endInclusive))}`,
      `SUMMARY:${escapeText(summary)}`,
      "TRANSP:TRANSPARENT",
    );
    if (location) lines.push(`LOCATION:${escapeText(location)}`);
    if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
    lines.push("END:VEVENT");
  };

  for (const day of input.days) {
    allDay(`day-${day.date}`, day.date, day.date, day.title, null);
  }

  for (const item of input.items) {
    if (!item.startTime) {
      allDay(
        item.id,
        item.date,
        item.date,
        item.label,
        item.location,
        item.note || undefined,
      );
      continue;
    }
    const end =
      item.endTime && item.endTime > item.startTime
        ? item.endTime
        : plusOneHour(item.startTime);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${item.id}@sinora`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;TZID=${TZID}:${localDateTime(item.date, item.startTime)}`,
      `DTEND;TZID=${TZID}:${localDateTime(item.date, end)}`,
      `SUMMARY:${escapeText(item.label)}`,
    );
    if (item.location) lines.push(`LOCATION:${escapeText(item.location)}`);
    if (item.note) lines.push(`DESCRIPTION:${escapeText(item.note)}`);
    lines.push("END:VEVENT");
  }

  for (const event of input.events ?? []) {
    allDay(
      `event-${event.id}`,
      event.start,
      event.end,
      event.title,
      event.location,
    );
  }

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join(CRLF) + CRLF;
}

/** Nom de fichier sans accents ni caracteres speciaux. */
export function icsFileName(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "voyage"}.ics`;
}
