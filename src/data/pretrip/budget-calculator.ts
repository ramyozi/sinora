import type { City } from "@/data/cities";
import {
  defaultNightsFor,
  tariffsForCity,
  type PricingTier,
} from "@/data/routes/pricing";
import type { TravelProfile } from "@/data/routes/preferences";

// Estimation du budget sur place. Hébergement, repas et visites reprennent le
// modèle de tarifs du planificateur (data/routes/pricing) pour que les deux
// outils donnent les mêmes ordres de grandeur ; transports urbains et trains
// sont ajoutés ici.

/** Cours de référence : Banque de France, 10 décembre 2026. */
export const EUR_TO_CNY = 7.2427;
export const RATE_DATE = "2026-12-10";
export const RATE_SOURCE_URL =
  "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-de-change-parites-quotidiennes-2026-12-11";

/** Métro, bus et quelques courses DiDi, par personne et par jour. */
const LOCAL_TRANSPORT: Record<PricingTier, number> = {
  eco: 20,
  comfort: 60,
  luxury: 150,
};

/** Trajet moyen en train à grande vitesse, par personne (2de, 2de, 1re). */
const HIGH_SPEED_TRIP: Record<PricingTier, number> = {
  eco: 300,
  comfort: 400,
  luxury: 900,
};

/** Fourchette autour de l'estimation centrale. */
export const RANGE_LOW = 0.85;
export const RANGE_HIGH = 1.25;

export const TRAVELERS_FOR_PROFILE: Record<TravelProfile, number> = {
  solo: 1,
  couple: 2,
  family: 4,
  group: 4,
};

export interface BudgetInput {
  city: City;
  days: number;
  tier: PricingTier;
  travelers: number;
  trainTrips: number;
}

export type BudgetLine =
  "lodging" | "food" | "activities" | "localTransport" | "trains";

export const BUDGET_LINES: BudgetLine[] = [
  "lodging",
  "food",
  "activities",
  "localTransport",
  "trains",
];

export interface BudgetEstimate {
  /** Montants en yuans pour tout le groupe et tout le séjour. */
  lines: Record<BudgetLine, number>;
  total: number;
  perPerson: number;
  perPersonPerDay: number;
  rooms: number;
  /** Prix d'une chambre pour une nuit, en yuans. */
  lodgingPerNight: number;
}

/** Deux voyageurs par chambre. */
export function roomsFor(travelers: number): number {
  return Math.max(1, Math.ceil(travelers / 2));
}

export function estimateBudget(input: BudgetInput): BudgetEstimate {
  const days = Math.max(1, Math.round(input.days));
  const travelers = Math.max(1, Math.round(input.travelers));
  const nights = Math.max(0, days - 1);
  const rooms = roomsFor(travelers);
  const tariffs = tariffsForCity(input.city);
  // Le tarif « activités » du modèle couvre un séjour type dans la ville.
  const activitiesPerDay =
    tariffs.activities[input.tier] / Math.max(1, defaultNightsFor(input.city));

  const lines: Record<BudgetLine, number> = {
    lodging: tariffs.lodging[input.tier] * nights * rooms,
    food: tariffs.food[input.tier] * days * travelers,
    activities: Math.round(activitiesPerDay * days * travelers),
    localTransport: LOCAL_TRANSPORT[input.tier] * days * travelers,
    trains: HIGH_SPEED_TRIP[input.tier] * input.trainTrips * travelers,
  };
  const total = BUDGET_LINES.reduce((sum, line) => sum + lines[line], 0);
  return {
    lines,
    total,
    perPerson: total / travelers,
    perPersonPerDay: total / travelers / days,
    rooms,
    lodgingPerNight: tariffs.lodging[input.tier],
  };
}

export function toEuros(cny: number): number {
  return cny / EUR_TO_CNY;
}

/** Arrondi lisible : à 10 près sous 1 000, à 50 près au-delà. */
export function roundBudget(value: number): number {
  const step = value < 1000 ? 10 : 50;
  return Math.round(value / step) * step;
}
