import "server-only";
import type { AirQualitySnapshot } from "./air-quality";
import type { WeatherSnapshot } from "./weather";

export interface CityContextSnapshot {
  slug: string;
  weather: WeatherSnapshot | null;
  aqi: AirQualitySnapshot | null;
}
