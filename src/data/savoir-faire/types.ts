import type { LocalizedText } from "@/data/cities/types";

/** Grandes familles de savoir-faire, chacune avec sa couleur et son pictogramme. */
export const FAMILIES = [
  "the",
  "artisanat",
  "cuisine",
  "fete",
  "nature",
] as const;
export type Family = (typeof FAMILIES)[number];

export interface DayStep {
  /** Heure indicative, « 08:00 ». */
  time: string;
  text: LocalizedText;
}

export interface Word {
  hanzi: string;
  pinyin: string;
  meaning: LocalizedText;
}

/**
 * Un savoir-faire attaché à une ville : ce qu'on y fait mieux qu'ailleurs,
 * où le voir, quand y aller et quoi en rapporter.
 */
export interface SavoirFaire {
  slug: string;
  citySlug: string;
  family: Family;
  /** Nom complet : « Le thé vert Longjing ». */
  name: LocalizedText;
  /** Étiquette courte sur la carte : « Thé vert ». */
  short: LocalizedText;
  hanzi: string;
  pinyin: string;
  /** Une phrase qui donne envie d'y aller. */
  tagline: LocalizedText;
  /** Comment c'est fait, en quelques phrases. */
  gesture: LocalizedText;
  /** Mois conseillés, de 1 à 12. */
  months: number[];
  seasonNote: LocalizedText;
  /** Lieux de l'appli liés au savoir-faire (slugs d'activités). */
  places: string[];
  day: DayStep[];
  words: Word[];
  souvenirs: LocalizedText[];
  /** Articles Wikipedia (anglais) pour les photos, la première en tête. */
  wikiTitles: string[];
}
