import { savoirFaireDataset as premiers } from "./dataset";
import { savoirFaireVilles } from "./dataset-villes";
import type { Family, SavoirFaire } from "./types";

const savoirFaireDataset = [...premiers, ...savoirFaireVilles];

export type { DayStep, Family, SavoirFaire, Word } from "./types";
export { FAMILIES } from "./types";

export function getAllSavoirFaire(): SavoirFaire[] {
  return savoirFaireDataset;
}

export function getSavoirFaireBySlug(slug: string): SavoirFaire | undefined {
  return savoirFaireDataset.find((s) => s.slug === slug);
}

export function getSavoirFaireForCity(citySlug: string): SavoirFaire[] {
  return savoirFaireDataset.filter((s) => s.citySlug === citySlug);
}

/** Vrai si le mois (1 à 12) fait partie de la bonne saison. */
export function isInSeason(entry: SavoirFaire, month: number): boolean {
  return entry.months.includes(month);
}

export function byFamily(
  list: SavoirFaire[],
  families: readonly Family[],
): SavoirFaire[] {
  if (families.length === 0) return list;
  return list.filter((s) => families.includes(s.family));
}
