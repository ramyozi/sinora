import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CityRegion } from "@/data/cities";
import type { EventOccurrence, SinoraEvent } from "@/data/events";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import { CompactRow, regionClass } from "@/components/v2/ui/primitives";
import { calendarMonths } from "./calendar";

/** Titres montrés par jour sur grand écran avant « +n autres ». */
const PER_DAY = 3;

// Agenda en calendrier : un mois par grille, du lundi au dimanche. Sur
// grand écran, les titres sont dans les cases ; sur téléphone, des points
// de couleur marquent les jours et la liste du mois suit la grille.
export function EventsCalendar({
  entries,
  today,
  locale,
  dict,
  cityOf,
}: {
  entries: { event: SinoraEvent; occurrence: EventOccurrence }[];
  today: string;
  locale: Locale;
  dict: Dictionary;
  cityOf: (slug: string) => { name: string; region: CityRegion } | undefined;
}) {
  const v = dict.beta.views;
  const months = calendarMonths(entries, today);
  // 1er janvier 2024 : un lundi, pour nommer les jours dans la langue.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    formatIsoDate(`2024-01-0${i + 1}`, locale, { weekday: "short" }),
  );

  return (
    <>
      {months.map((m) => (
        <section key={m.month} className="mt-5">
          <h2 className="s-h2 mb-2 text-[18px] first-letter:uppercase">
            {formatIsoDate(`${m.month}-01`, locale, {
              month: "long",
              year: "numeric",
            })}
          </h2>
          <div className="s-cal">
            {weekdays.map((w) => (
              <div key={w} className="s-wd" aria-hidden>
                {w}
              </div>
            ))}
            {m.cells.map((cell, i) =>
              cell === null ? (
                <div key={`o${i}`} className="s-day s-out" aria-hidden />
              ) : (
                <div key={cell.date} className="s-day">
                  <div
                    className={`s-dn ${cell.date === today ? "s-today" : ""}`}
                  >
                    {Number(cell.date.slice(8))}
                  </div>
                  {cell.items.length > 0 ? (
                    <div className="s-dots lg:hidden!" aria-hidden>
                      {cell.items.slice(0, 4).map(({ event, occurrence }) => (
                        <i
                          key={`${event.slug}-${occurrence.start}`}
                          className={regionClass(
                            cityOf(event.citySlug)?.region ?? "centre",
                          )}
                        />
                      ))}
                    </div>
                  ) : null}
                  <div className="hidden lg:block">
                    {cell.items
                      .slice(0, PER_DAY)
                      .map(({ event, occurrence }) => (
                        <Link
                          key={`${event.slug}-${occurrence.start}`}
                          href={localizedPath(`/events/${event.slug}`, locale)}
                          title={
                            occurrence.end !== occurrence.start
                              ? `${event.title[locale]}, ${fmt(v.until, {
                                  date: formatIsoDate(occurrence.end, locale, {
                                    day: "numeric",
                                    month: "long",
                                  }),
                                })}`
                              : event.title[locale]
                          }
                        >
                          {event.title[locale]}
                        </Link>
                      ))}
                    {cell.items.length > PER_DAY ? (
                      <span className="s-more">
                        {fmt(v.more, { n: cell.items.length - PER_DAY })}
                      </span>
                    ) : null}
                  </div>
                </div>
              ),
            )}
          </div>
          <ul className="s-card s-stack mt-2 lg:hidden">
            {m.entries.map(({ event, occurrence }) => {
              const city = cityOf(event.citySlug);
              return (
                <li key={`${event.slug}-${occurrence.start}`}>
                  <CompactRow
                    href={localizedPath(`/events/${event.slug}`, locale)}
                    lead={
                      // Déjà commencé : rangé à aujourd'hui, dit « en cours ».
                      occurrence.start < today
                        ? dict.events.filters.ongoingGroup
                        : formatIsoDate(occurrence.start, locale, {
                            day: "numeric",
                            month: "short",
                          })
                    }
                    title={event.title[locale]}
                    aside={city?.name}
                    region={city?.region}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
