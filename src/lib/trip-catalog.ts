import "server-only";
import type { Locale } from "@/i18n/config";
import { cityName, getAllCities, sortCitiesByName } from "@/data/cities";
import { defaultPopularity, getAllEvents } from "@/data/events";
import { getAllActivities } from "@/data/activities";
import { sortByEditorialScore } from "@/data/activities/scoring";
import type {
  TripActivity,
  TripCity,
  TripEvent,
} from "@/components/trip/build-plan";

const ACTIVITIES_PER_CITY = 24;

// Referentiel minimal envoye aux composants de planification (page
// programme, ville de base, creation de voyage) : uniquement les champs
// utiles, deja traduits dans la langue de la page.
export function getTripCatalog(locale: Locale): {
  cities: TripCity[];
  events: TripEvent[];
  activities: TripActivity[];
} {
  const cities: TripCity[] = sortCitiesByName(getAllCities(), locale).map(
    (c) => ({
      slug: c.slug,
      name: cityName(c, locale),
      stay: c.recommendedStay,
      coords: c.coordinates,
    }),
  );

  const events: TripEvent[] = getAllEvents({ editions: true }).map((e) => ({
    slug: e.slug,
    title: e.title[locale],
    citySlug: e.citySlug,
    category: e.category,
    occurrences: e.occurrences,
    popularityScore: e.popularityScore ?? defaultPopularity(e),
    ...(e.edition ? { edition: e.edition } : {}),
    ...(e.eventPriority === "high" && e.recommendedStayExtensionDays >= 1
      ? { stayExtraDays: e.recommendedStayExtensionDays }
      : {}),
  }));

  // Les meilleures activites de chaque ville, triees par score editorial :
  // de quoi proposer plusieurs idees par jour sans tout envoyer au client.
  const perCity = new Map<string, number>();
  const activities: TripActivity[] = [];
  for (const a of sortByEditorialScore(getAllActivities())) {
    const count = perCity.get(a.citySlug) ?? 0;
    if (count >= ACTIVITIES_PER_CITY) continue;
    perCity.set(a.citySlug, count + 1);
    activities.push({
      slug: a.slug,
      title: a.title[locale],
      citySlug: a.citySlug,
    });
  }

  return { cities, events, activities };
}
