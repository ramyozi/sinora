import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getTripCatalog } from "@/lib/trip-catalog";
import { Container } from "@/components/ui/container";
import { TripView } from "@/components/trip/trip-view";
import { ChinesePlacesProvider } from "@/components/trip/chinese-card";
import { getChinesePlaces } from "@/lib/chinese-places";
import { getAllCities } from "@/data/cities";
import { uiOf } from "@/lib/render-mode";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: `${dict.journal.trip.plan.title} - Sinora`,
    // Contenu propre a chaque navigateur : rien a indexer.
    robots: { index: false, follow: false },
  });
}

// Page d'un voyage du carnet. Les donnees vivent dans le localStorage : le
// serveur fournit seulement les traductions et le referentiel, le composant
// client retrouve le voyage par son identifiant.
export default async function TripPage({
  params,
}: PageProps<"/[mode]/[locale]/journal/[tripId]">) {
  const { locale, tripId } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const { cities, events, activities } = getTripCatalog(locale);
  const regions =
    (await uiOf(params)) === "v2"
      ? Object.fromEntries(getAllCities().map((c) => [c.slug, c.region]))
      : undefined;

  return (
    <Container className="py-6 sm:py-10">
      <ChinesePlacesProvider places={getChinesePlaces()}>
        <TripView
          tripId={tripId}
          locale={locale}
          dict={dict}
          cities={cities}
          events={events}
          activities={activities}
          regions={regions}
        />
      </ChinesePlacesProvider>
    </Container>
  );
}
