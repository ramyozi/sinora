import type { Family } from "@/data/savoir-faire";

/** Ce que la carte et la liste reçoivent pour chaque savoir-faire. */
export interface SfItem {
  slug: string;
  href: string;
  family: Family;
  name: string;
  short: string;
  city: string;
  hanzi: string;
  lat: number;
  lng: number;
  months: number[];
  season: string;
  places: number;
  image: string | null;
  /** Noms, ville et caractères dans toutes les langues, pour la recherche. */
  search: string;
}

export interface SfLabels {
  title: string;
  intro: string;
  search: string;
  searchLabel: string;
  filters: string;
  all: string;
  seasonFilter: string;
  families: Record<Family, string>;
  list: string;
  map: string;
  places: { one: string; other: string };
  inSeason: string;
  open: string;
  close: string;
  count: { one: string; other: string };
  empty: string;
  cluster: string;
  mapLabel: string;
  unavailable: string;
  gestures: { desktop: string; mobile: string };
}

export function plural(
  forms: { one: string; other: string },
  n: number,
): string {
  return (n === 1 ? forms.one : forms.other).replace("{n}", String(n));
}
