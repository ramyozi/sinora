import { CloudRain, Sun } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import {
  CLIMATE_PERIOD,
  climateOf,
  monthsOfSeasons,
} from "@/data/cities/climate";
import { cn } from "@/lib/cn";

const BAR_HEIGHT = 120;
const RAIN_HEIGHT = 56;

// Climat mois par mois : amplitude des températures et pluie, avec les mois
// conseillés en vert et le mois en cours encadré.
export function ClimateChart({
  city,
  locale,
  dict,
  currentMonth,
}: {
  city: City;
  locale: Locale;
  dict: Dictionary;
  /** Mois en cours (0 = janvier), pour le repère « ce mois-ci ». */
  currentMonth: number;
}) {
  const months = climateOf(city.slug);
  if (!months) return null;
  const t = dict.destinations.climate;
  const best = monthsOfSeasons(city.bestSeasons);
  const low = Math.floor(Math.min(...months.map((m) => m.tmin)));
  const high = Math.ceil(Math.max(...months.map((m) => m.tmax)));
  const span = Math.max(high - low, 1);
  const maxRain = Math.max(...months.map((m) => m.rain), 1);
  const monthName = (i: number, style: "short" | "long") =>
    new Intl.DateTimeFormat(locale, { month: style, timeZone: "UTC" }).format(
      new Date(Date.UTC(2027, i, 1)),
    );
  const y = (temp: number) => ((high - temp) / span) * BAR_HEIGHT;

  return (
    <section aria-labelledby="climate-title">
      <h2
        id="climate-title"
        className="text-foreground text-2xl font-semibold tracking-tight"
      >
        {t.title}
      </h2>
      <p className="text-muted mt-2 text-sm">
        {t.subtitle.replace("{period}", CLIMATE_PERIOD)}
      </p>

      <div className="rounded-card border-border bg-surface mt-5 border p-4 sm:p-6">
        <div className="text-muted mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="bg-jade/15 border-jade/40 size-3 rounded border" />
            {t.best}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="ring-accent size-3 rounded ring-2 ring-inset" />
            {t.now}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sun className="text-accent size-3.5" aria-hidden />
            {t.legendTemp}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CloudRain
              className="size-3.5 text-sky-600 dark:text-sky-400"
              aria-hidden
            />
            {t.legendRain}
          </span>
        </div>

        <div className="-mx-1 min-w-0 overflow-x-auto pb-1" aria-hidden>
          <ol className="grid grid-cols-12 gap-px px-1 sm:min-w-[36rem] sm:gap-1">
            {months.map((m, i) => (
              <li
                key={i}
                className={cn(
                  "flex min-w-0 flex-col items-center rounded-lg px-0 py-2 sm:rounded-xl sm:px-0.5",
                  best.has(i) && "bg-jade/10",
                  i === currentMonth && "ring-accent ring-2 ring-inset",
                )}
              >
                <div
                  className="relative w-full"
                  style={{ height: BAR_HEIGHT + 40 }}
                >
                  <span
                    className="text-foreground absolute inset-x-0 text-center text-[10px] font-semibold tabular-nums sm:text-xs"
                    style={{ top: y(m.tmax) }}
                  >
                    {Math.round(m.tmax)}°
                  </span>
                  <div
                    className="absolute left-1/2 w-2 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#d8443a] to-[#e9a23b] sm:w-2.5"
                    style={{
                      top: y(m.tmax) + 18,
                      height: Math.max(y(m.tmin) - y(m.tmax), 4),
                    }}
                  />
                  <span
                    className="text-muted absolute inset-x-0 text-center text-[10px] tabular-nums sm:text-xs"
                    style={{ top: y(m.tmin) + 22 }}
                  >
                    {Math.round(m.tmin)}°
                  </span>
                </div>
                <div
                  className="mt-3 flex w-full items-end justify-center"
                  style={{ height: RAIN_HEIGHT }}
                >
                  <div
                    className="w-3 rounded-t bg-sky-500/70 sm:w-5 dark:bg-sky-400/70"
                    style={{
                      height: Math.max((m.rain / maxRain) * RAIN_HEIGHT, 2),
                    }}
                  />
                </div>
                <span className="text-muted mt-1 text-[9px] tabular-nums sm:text-[11px]">
                  {m.rain}
                </span>
                <span className="text-foreground mt-2 text-[10px] font-medium capitalize sm:text-xs">
                  {monthName(i, "short").replace(".", "")}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sr-only">
          <table>
            <caption>
              {t.tableCaption.replace("{city}", city.name[locale])}
            </caption>
            <thead>
              <tr>
                <th scope="col">{t.colMonth}</th>
                <th scope="col">{t.colMax}</th>
                <th scope="col">{t.colMin}</th>
                <th scope="col">{t.colRain}</th>
                <th scope="col">{t.colRainDays}</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m, i) => (
                <tr key={i}>
                  <th scope="row">{monthName(i, "long")}</th>
                  <td>{m.tmax} °C</td>
                  <td>{m.tmin} °C</td>
                  <td>{m.rain} mm</td>
                  <td>{m.rainDays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-muted mt-4 text-xs">
          {t.rainUnit}{" "}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground underline underline-offset-2"
          >
            {t.source}
          </a>
        </p>
      </div>
    </section>
  );
}
