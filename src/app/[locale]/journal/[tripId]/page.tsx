import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { cityName, getAllCities } from "@/data/cities";
import { Container } from "@/components/ui/container";
import { TripView } from "@/components/trip/trip-view";
import { defaultPopularity, getAllEvents } from "@/data/events";
import { getAllActivities } from "@/data/activities";
import { sortByEditorialScore } from "@/data/activities/scoring";
import type {
  TripActivity,
  TripCity,
  TripEvent,
} from "@/components/trip/build-plan";

const ACTIVITIES_PER_CITY = 24;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return {
    title: `${dict.journal.trip.plan.title} - Sinora`,
    // Contenu propre a chaque navigateur : rien a indexer.
    robots: { index: false, follow: false },
  };
}

// Page d'un voyage du carnet. Les donnees vivent dans le localStorage : le
// serveur fournit seulement les traductions et le referentiel des villes,
// le composant client retrouve le voyage par son identifiant.
export default async function TripPage({
  params,
}: PageProps<"/[locale]/journal/[tripId]">) {
  const { locale, tripId } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const cities: TripCity[] = getAllCities().map((c) => ({
    slug: c.slug,
    name: cityName(c, locale),
    stay: c.recommendedStay,
    coords: c.coordinates,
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
  const events: TripEvent[] = getAllEvents().map((e) => ({
    slug: e.slug,
    title: e.title[locale],
    citySlug: e.citySlug,
    category: e.category,
    occurrences: e.occurrences,
    popularityScore: e.popularityScore ?? defaultPopularity(e),
  }));

  return (
    <Container className="py-6 sm:py-10">
      <TripView
        tripId={tripId}
        locale={locale}
        dict={dict}
        cities={cities}
        events={events}
        activities={activities}
      />
    </Container>
  );
}
