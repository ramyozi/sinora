import type { City } from "@/data/cities";

/** Texte sans accents ni espaces, pour comparer les noms de villes. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[\s'-]/g, "");
}

/** Vrai si le nom de la ville, dans une des langues, contient la recherche. */
export function matchesCity(city: City, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return [city.slug, city.name.fr, city.name.en, city.name.zh].some((n) =>
    normalize(n).includes(q),
  );
}
