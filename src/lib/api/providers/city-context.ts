import "server-only";
import type { City } from "@/data/cities";
import { getAirQualityMany, type AirQualitySnapshot } from "./air-quality";
import { getWeatherMany, type WeatherSnapshot } from "./weather";

export interface CityContextSnapshot {
  slug: string;
  weather: WeatherSnapshot | null;
  aqi: AirQualitySnapshot | null;
}

/**
 * Météo et qualité de l'air de toutes les villes en deux appels groupés.
 * Les providers gèrent leur cache (30 min / 1 h) et renvoient `null` par
 * ville en cas d'échec.
 */
export async function getCityContextSnapshots(
  cities: City[],
): Promise<Record<string, CityContextSnapshot>> {
  const points = cities.map((c) => c.coordinates);
  const [weather, aqi] = await Promise.all([
    getWeatherMany(points),
    getAirQualityMany(points),
  ]);
  return Object.fromEntries(
    cities.map((city, i) => [
      city.slug,
      {
        slug: city.slug,
        weather: weather[i] ?? null,
        aqi: aqi[i] ?? null,
      } satisfies CityContextSnapshot,
    ]),
  );
}
