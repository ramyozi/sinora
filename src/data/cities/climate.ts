import type { Season } from "./types";
import data from "./climate.json";

// Normales mensuelles par ville, calculées depuis l'archive Open-Meteo
// (réanalyse ERA5) par scripts/generate-climate.mts.

export interface MonthClimate {
  /** Maximale moyenne du jour, en °C. */
  tmax: number;
  /** Minimale moyenne du jour, en °C. */
  tmin: number;
  /** Cumul moyen de pluie du mois, en mm. */
  rain: number;
  /** Nombre moyen de jours avec au moins 1 mm de pluie. */
  rainDays: number;
}

const cities = data.cities as Record<string, MonthClimate[]>;

export const CLIMATE_PERIOD = data.period;

/** Les douze mois d'une ville (janvier en premier), ou null si inconnue. */
export function climateOf(slug: string): MonthClimate[] | null {
  const months = cities[slug];
  return months && months.length === 12 ? months : null;
}

const SEASON_MONTHS: Record<Season, number[]> = {
  printemps: [2, 3, 4],
  ete: [5, 6, 7],
  automne: [8, 9, 10],
  hiver: [11, 0, 1],
};

/** Indices de mois (0 = janvier) couverts par une liste de saisons. */
export function monthsOfSeasons(seasons: Season[]): Set<number> {
  return new Set(seasons.flatMap((s) => SEASON_MONTHS[s]));
}

/**
 * Mois (0 = janvier) couverts par un séjour, dans l'ordre et sans doublon :
 * un voyage du 25 avril au 3 mai couvre avril puis mai.
 */
export function monthsBetween(start: string, end: string): number[] {
  const months: number[] = [];
  let y = Number(start.slice(0, 4));
  let m = Number(start.slice(5, 7)) - 1;
  const endY = Number(end.slice(0, 4));
  const endM = Number(end.slice(5, 7)) - 1;
  while ((y < endY || (y === endY && m <= endM)) && months.length < 12) {
    months.push(m);
    m += 1;
    if (m === 12) {
      m = 0;
      y += 1;
    }
  }
  return months;
}
