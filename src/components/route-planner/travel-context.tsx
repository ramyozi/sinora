import {
  CalendarClock,
  CloudFog,
  CloudRain,
  CloudSnow,
  Cloud,
  Sun,
  CloudSun,
  Zap,
  Wind,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City, Season } from "@/data/cities";
import type { Connection, PeakWindow, ResolvedSegment } from "@/data/routes";
import type { CityContextEntry } from "@/features/city-context/store";
import { aqiBandFromIndex, type AqiBand } from "@/lib/api/providers/aqi-bands";
import {
  weatherKindFromCode,
  type WeatherKind,
} from "@/lib/api/providers/weather-codes";

interface Props {
  cities: City[];
  resolved: ResolvedSegment[];
  peakAlerts: PeakWindow[];
  locale: Locale;
  dict: Dictionary;
  cityContext?: Record<string, CityContextEntry>;
}

const weatherIconByKind: Record<WeatherKind, typeof Sun> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudRain,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: Zap,
};

const aqiBandClass: Record<AqiBand, string> = {
  "very-good": "text-emerald-400",
  good: "text-emerald-800 dark:text-emerald-400",
  moderate: "text-amber-800 dark:text-amber-400",
  poor: "text-orange-700 dark:text-orange-400",
  "very-poor": "text-rose-700 dark:text-rose-400",
  extreme: "text-rose-700",
};

const seasonOrder: Season[] = ["printemps", "ete", "automne", "hiver"];

// Saisons communes à toutes les villes : intersection des bestSeasons.
function commonBestSeasons(cities: City[]): Season[] {
  if (cities.length === 0) return [];
  const sets = cities.map((c) => new Set(c.bestSeasons));
  return seasonOrder.filter((s) => sets.every((set) => set.has(s)));
}

// Saisons "majoritaires" : présentes dans au moins la moitié des villes.
function majoritySeasons(cities: City[]): Season[] {
  if (cities.length === 0) return [];
  const count = new Map<Season, number>();
  for (const c of cities) {
    for (const s of c.bestSeasons) {
      count.set(s, (count.get(s) ?? 0) + 1);
    }
  }
  return seasonOrder.filter(
    (s) => (count.get(s) ?? 0) >= Math.ceil(cities.length / 2),
  );
}

function uniqueCrowdedKinds(resolved: ResolvedSegment[]): string[] {
  const set = new Set<string>();
  for (const seg of resolved) {
    for (const conn of seg.connections as Connection[]) {
      for (const p of conn.crowdedPeriods ?? []) set.add(p);
    }
  }
  return Array.from(set);
}

// Synthèse contextuelle : saison conseillée, pics calendaires, dates à éviter.
export function TravelContextPanel({
  cities,
  resolved,
  peakAlerts,
  locale,
  dict,
  cityContext,
}: Props) {
  if (cities.length === 0) return null;
  const rp = dict.routePlanner;
  const tc = rp.context;

  const common = commonBestSeasons(cities);
  const majority = majoritySeasons(cities);
  const fallback = majority.length > 0 ? majority : seasonOrder;
  const seasonsToShow = common.length > 0 ? common : fallback;
  const matchKind: "common" | "majority" | "any" =
    common.length > 0 ? "common" : majority.length > 0 ? "majority" : "any";

  const crowded = uniqueCrowdedKinds(resolved);

  return (
    <section className="rounded-card border-border bg-surface border p-5">
      <header>
        <h3 className="text-muted text-sm font-semibold tracking-wide uppercase">
          {tc.title}
        </h3>
        <p className="text-muted mt-1 text-xs">{tc.subtitle}</p>
      </header>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-card bg-surface-muted p-4">
          <div className="text-muted flex items-center gap-2 text-xs tracking-wide uppercase">
            <Sun className="text-accent size-4" />
            {tc.bestWindow}
          </div>
          <div className="text-foreground mt-2 text-base font-semibold">
            {seasonsToShow.map((s) => dict.labels.seasons[s]).join(" · ")}
          </div>
          <p className="text-muted mt-1 text-xs">{tc.match[matchKind]}</p>
        </div>

        <div className="rounded-card bg-surface-muted p-4">
          <div className="text-muted flex items-center gap-2 text-xs tracking-wide uppercase">
            <CalendarClock className="text-accent size-4" />
            {tc.calendar}
          </div>
          {peakAlerts.length === 0 ? (
            <p className="text-foreground/80 mt-2 text-sm">{tc.noPeak}</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {peakAlerts.map((p, idx) => (
                <li
                  key={`${p.kind}-${p.start}-${idx}`}
                  className="flex items-baseline gap-2"
                >
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${
                      isWithin(p, new Date()) ? "bg-amber-500" : "bg-muted"
                    }`}
                  />
                  <span className="text-foreground">
                    {tc.peakLabels[p.kind]}
                  </span>
                  <span className="text-muted">
                    {formatRange(p.start, p.end, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {crowded.length > 0 && (
            <p className="text-muted mt-3 text-xs">
              {tc.affectsRoute.replace(
                "{kinds}",
                crowded
                  .map((k) => tc.peakLabels[k as keyof typeof tc.peakLabels])
                  .join(", "),
              )}
            </p>
          )}
        </div>
      </div>

      {cityContext && cities.length > 0 && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map((city) => {
            const entry = cityContext[city.slug];
            const snap = typeof entry === "object" ? entry : undefined;
            const loading = entry === undefined || entry === "loading";
            const weather = snap?.weather?.current;
            const aqi = snap?.aqi;
            const kind = weather
              ? weatherKindFromCode(weather.weatherCode)
              : null;
            const Icon = kind ? weatherIconByKind[kind] : Wind;
            const band = aqi ? aqiBandFromIndex(aqi.europeanAqi) : null;
            return (
              <div
                key={city.slug}
                className="rounded-card border-border bg-surface-muted flex items-center gap-3 border px-3 py-2 text-sm"
              >
                <Icon className="text-accent size-5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-foreground truncate font-medium">
                    {city.name[locale]}
                  </div>
                  <div className="text-muted text-xs">
                    {weather ? (
                      <>
                        {Math.round(weather.temperature)}°C
                        {kind ? ` · ${dict.weather.kinds[kind]}` : ""}
                      </>
                    ) : loading ? (
                      dict.weather.loading
                    ) : (
                      dict.weather.unavailable
                    )}
                  </div>
                </div>
                {band && aqi && (
                  <div
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${aqiBandClass[band]}`}
                    title={`AQI ${aqi.europeanAqi}`}
                  >
                    {dict.airQuality.bands[band]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function isWithin(p: PeakWindow, d: Date): boolean {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const key = `${y}-${m}-${day}`;
  return key >= p.start && key <= p.end;
}

function formatRange(start: string, end: string, locale: Locale): string {
  if (start === end) return formatDate(start, locale);
  return `${formatDate(start, locale)} - ${formatDate(end, locale)}`;
}

function formatDate(iso: string, locale: Locale): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const tag = locale === "zh" ? "zh-CN" : locale === "en" ? "en-GB" : "fr-FR";
  return d.toLocaleDateString(tag, {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}
