"use client";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { DailyItem, SavedTrip } from "@/features/travel-journal";
import { itemsOfDay } from "@/features/travel-journal/lib/day-items";
import { normalizeStops } from "@/features/travel-journal/lib/day-plan";
import { fmt, formatIsoDate } from "@/lib/format";
import type { TripCity, TripEvent } from "./build-plan";
import { useChinesePlace } from "./chinese-card";
import { useTripPlan } from "./use-trip-plan";

function PrintItem({ item }: { item: DailyItem }) {
  const place = useChinesePlace(item.ref);
  const time = item.startTime
    ? item.endTime
      ? `${item.startTime}-${item.endTime}`
      : item.startTime
    : "";
  return (
    <tr className="align-top">
      <td className="w-20 py-1 pr-3 tabular-nums">{time}</td>
      <td className="py-1">
        <span className="font-medium">{item.label}</span>
        {place && (
          <span lang="zh-CN" className="ml-2">
            {place.name}
            {place.detail ? `, ${place.detail}` : ""}
          </span>
        )}
        {item.note && <div className="text-xs">{item.note}</div>}
      </td>
    </tr>
  );
}

/**
 * Version imprimable du voyage : affichée uniquement à l'impression, à la
 * place de la page interactive.
 */
export function TripPrint({
  trip,
  locale,
  dict,
  cityMap,
  events,
}: {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
  cityMap: Map<string, TripCity>;
  events: TripEvent[];
}) {
  const t = dict.journal.trip;
  const { days, allItems } = useTripPlan(trip);
  const { stops, loop } = normalizeStops(trip.cities);
  const chain = [...stops, ...(loop ? [stops[0]] : [])]
    .map((slug) => cityMap.get(slug)?.name ?? slug)
    .join(" - ");
  const pinned = events.filter((e) => trip.pinnedEventSlugs.includes(e.slug));
  const date = (iso: string) =>
    formatIsoDate(iso, locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

  return (
    <div className="hidden text-sm text-black print:block">
      <h1 className="text-2xl font-bold">{trip.name}</h1>
      {chain && <p className="mt-1">{chain}</p>}
      {trip.dates.start && trip.dates.end && (
        <p className="mt-1">
          {date(trip.dates.start)} - {date(trip.dates.end)}
        </p>
      )}

      <h2 className="mt-6 text-lg font-semibold">{t.print.heading}</h2>
      {days.map((day, index) => {
        const items = itemsOfDay(allItems, day.id);
        const city = day.citySlug ? cityMap.get(day.citySlug)?.name : null;
        return (
          <section key={day.id} className="mt-4 break-inside-avoid">
            <h3 className="border-b border-black/30 pb-1 font-semibold first-letter:uppercase">
              {fmt(t.plan.dayLabel, { n: index + 1 })} · {date(day.date)}
              {city ? ` · ${city}` : ""}
            </h3>
            {items.length > 0 ? (
              <table className="mt-1 w-full">
                <tbody>
                  {items.map((item) => (
                    <PrintItem key={item.id} item={item} />
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-1">{t.plan.emptyDay}</p>
            )}
            {day.body && <p className="mt-1 italic">{day.body}</p>}
          </section>
        );
      })}

      {pinned.length > 0 && (
        <>
          <h2 className="mt-6 text-lg font-semibold">{t.print.events}</h2>
          <ul className="mt-1 list-disc pl-5">
            {pinned.map((e) => (
              <li key={e.slug}>{e.title}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-8 text-xs">{t.print.printedFrom}</p>
    </div>
  );
}
