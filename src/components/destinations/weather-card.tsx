import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatIsoDate } from "@/lib/format";
import type { WeatherSnapshot } from "@/lib/api/providers/weather";
import {
  weatherKindFromCode,
  type WeatherKind,
} from "@/lib/api/providers/weather-codes";

const dayIcon: Record<WeatherKind, LucideIcon> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: CloudLightning,
};

const nightIcon: Record<WeatherKind, LucideIcon> = {
  ...dayIcon,
  clear: Moon,
  partly: CloudMoon,
};

function dayAbbreviation(date: string, locale: Locale): string {
  // Jour calendaire tel quel (pas de decalage de fuseau), sans le point
  // final de l'abreviation francaise pour tenir dans une colonne etroite.
  return formatIsoDate(date.slice(0, 10), locale, { weekday: "short" }).replace(
    /\.$/,
    "",
  );
}

// Bloc météo actuelle + prévisions 7 jours pour une ville.
export function WeatherCard({
  weather,
  locale,
  dict,
}: {
  weather: WeatherSnapshot | null;
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section>
      <h2 className="text-foreground mb-6 text-2xl font-semibold tracking-tight">
        {dict.weather.title}
      </h2>

      {weather ? (
        <div className="rounded-card border-border bg-surface border p-6">
          <div className="grid gap-8 md:grid-cols-[1fr_2fr] md:items-center">
            <CurrentWeather weather={weather} dict={dict} />
            <DailyForecast weather={weather} locale={locale} />
          </div>
          <p className="text-muted mt-5 text-xs">
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground underline underline-offset-2"
            >
              {dict.weather.source}
            </a>
          </p>
        </div>
      ) : (
        <div className="rounded-card border-border bg-surface text-muted border p-6 text-sm">
          {dict.weather.unavailable}
        </div>
      )}
    </section>
  );
}

function CurrentWeather({
  weather,
  dict,
}: {
  weather: WeatherSnapshot;
  dict: Dictionary;
}) {
  const kind = weatherKindFromCode(weather.current.weatherCode);
  const Icon = weather.current.isDay ? dayIcon[kind] : nightIcon[kind];

  return (
    <div className="flex items-center gap-5">
      <span className="bg-accent/10 text-accent grid size-16 shrink-0 place-items-center rounded-2xl">
        <Icon className="size-9" />
      </span>
      <div>
        <div className="text-foreground text-4xl font-semibold">
          {Math.round(weather.current.temperature)}°
        </div>
        <div className="text-muted mt-0.5 text-sm">
          {dict.weather.kinds[kind]}
        </div>
        <div className="text-muted mt-2 flex items-center gap-1.5 text-xs">
          <Wind className="size-3.5" />
          {Math.round(weather.current.windSpeed)} {dict.weather.kmh}
        </div>
      </div>
    </div>
  );
}

function DailyForecast({
  weather,
  locale,
}: {
  weather: WeatherSnapshot;
  locale: Locale;
}) {
  return (
    <ul className="grid grid-cols-7 gap-1.5">
      {weather.daily.slice(0, 7).map((day) => {
        const kind = weatherKindFromCode(day.weatherCode);
        const Icon = dayIcon[kind];
        return (
          <li
            key={day.date}
            className="bg-surface-muted rounded-xl px-0.5 py-2 text-center sm:p-2"
          >
            <div className="text-muted text-[11px] first-letter:uppercase sm:text-xs">
              {dayAbbreviation(day.date, locale)}
            </div>
            <Icon className="text-foreground mx-auto mt-1.5 size-5" />
            <div className="text-foreground mt-1.5 text-xs font-semibold whitespace-nowrap tabular-nums">
              {Math.round(day.tempMax)}°
            </div>
            <div className="text-muted text-xs whitespace-nowrap tabular-nums">
              {Math.round(day.tempMin)}°
            </div>
          </li>
        );
      })}
    </ul>
  );
}
