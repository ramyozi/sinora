import { getCityBySlug } from "./index";

const cache = new Map<string, string>();

/**
 * Noms d'une ville dans toutes les langues, pour la recherche texte.
 * Le slug seul ne suffit pas : « pekin » ne correspond ni à « Beijing » ni à « 北京 ».
 */
export function citySearchTerms(slug: string): string {
  const cached = cache.get(slug);
  if (cached !== undefined) return cached;
  const city = getCityBySlug(slug);
  const terms = city
    ? [slug, city.name.fr, city.name.en, city.name.zh].join(" ")
    : slug;
  cache.set(slug, terms);
  return terms;
}
