import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarRange, Compass, MapPin, MapPinned } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getCityBySlug, getCitySlugs } from "@/data/cities";
import { localizedPath } from "@/lib/navigation";
import { getAirQuality } from "@/lib/api/providers/air-quality";
import { getWeather } from "@/lib/api/providers/weather";
import { getWikiGallery } from "@/lib/api/providers/wiki-gallery";
import { getWikiLeadImage } from "@/lib/api/providers/wiki-image";
import { Container } from "@/components/ui/container";
import { CityFacts } from "@/components/destinations/city-facts";
import { CityGallery } from "@/components/destinations/city-gallery";
import { CityHero } from "@/components/destinations/city-hero";
import { CityHighlights } from "@/components/destinations/city-highlights";
import { CityIdentitySection } from "@/components/destinations/city-identity";
import { CityPOIs } from "@/components/destinations/city-pois";
import { CityStickyCTA } from "@/components/destinations/city-sticky-cta";
import { AirQualityCard } from "@/components/destinations/air-quality-card";
import { LazyCityMap } from "@/components/destinations/lazy-city-map";
import { WeatherCard } from "@/components/destinations/weather-card";
import { LiveConditionCards } from "@/components/v2/city/live-conditions";
import { ClimateChart } from "@/components/destinations/climate-chart";
import { CityExplore } from "@/components/destinations/city-explore";
import { resolveEventImage } from "@/lib/event-image";
import { getAllActivities } from "@/data/activities";
import { sortByEditorialScore } from "@/data/activities/scoring";
import {
  NEARBY_RADIUS_KM,
  upcomingEventsForCity,
  upcomingEventsNearCity,
} from "@/data/events";
import { imageFromUrl } from "@/lib/api/providers/wiki-image";
import { V2CityPage } from "@/components/v2/city/city-page";
import { getSavoirFaireForCity } from "@/data/savoir-faire";
import { uiOf } from "@/lib/render-mode";

// Villes générées au build pour le mode par défaut ; les autres modes le
// sont à la première visite. Une ville inconnue donne la page 404.
// Dépend du jour (mois en cours, événements à venir) : refaite au plus une
// fois par jour.
export const revalidate = 86400;

export function generateStaticParams() {
  return getCitySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const city = getCityBySlug(slug);
  if (!isLocale(locale) || !city) return {};

  const name = city.name[locale];
  const photo = await getWikiLeadImage(city.wikiTitle);
  return withSocial(
    locale,
    {
      title: `${name} - Sinora`,
      description: city.summary[locale],
      alternates: { canonical: `/${locale}/destinations/${slug}` },
      openGraph: { description: city.tagline[locale], type: "article" },
    },
    photo ? { url: photo.url, alt: name } : null,
  );
}

export default async function CityPage({
  params,
}: PageProps<"/[mode]/[locale]/destinations/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const city = getCityBySlug(slug);
  if (!city) notFound();

  const pois = city.pointsOfInterest ?? [];
  // Météo et qualité de l'air : la nouvelle interface les charge dans le
  // navigateur, pour que la page reste en cache toute la journée.
  const v2 = (await uiOf(params)) === "v2";
  const [dict, weather, aqi, image, gallery, poiImages] = await Promise.all([
    getDictionary(locale),
    v2 ? null : getWeather(city.coordinates.lat, city.coordinates.lng),
    v2 ? null : getAirQuality(city.coordinates.lat, city.coordinates.lng),
    getWikiLeadImage(city.wikiTitle),
    getWikiGallery(city.wikiTitle, 6),
    Promise.all(
      pois.map((p) =>
        p.wikiTitle ? getWikiLeadImage(p.wikiTitle) : Promise.resolve(null),
      ),
    ),
  ]);

  // Activités et prochains événements de la ville, montrés sur sa page.
  const cityActivities = sortByEditorialScore(
    getAllActivities().filter((a) => a.citySlug === city.slug),
  );
  const seen = new Set<string>();
  const cityEvents = upcomingEventsForCity(city.slug)
    .sort((a, b) => a.occurrence.start.localeCompare(b.occurrence.start))
    .filter(({ event }) => !seen.has(event.slug) && seen.add(event.slug));
  const topActivities = cityActivities.slice(0, 6);
  const topEvents = cityEvents.slice(0, 6);
  const [activityImages, eventImages] = await Promise.all([
    Promise.all(
      topActivities.map((a) =>
        a.coverImageUrl
          ? imageFromUrl(a.coverImageUrl, a.coverImageAttribution ?? "")
          : a.coverWikiTitle
            ? getWikiLeadImage(a.coverWikiTitle)
            : null,
      ),
    ),
    Promise.all(
      topEvents.map(
        async ({ event }) => (await resolveEventImage(event)) ?? image,
      ),
    ),
  ]);
  const explore = {
    activities: topActivities.map((activity, i) => ({
      activity,
      image: activityImages[i] ?? null,
    })),
    activityCount: cityActivities.length,
    events: topEvents.map((e, i) => ({ ...e, image: eventImages[i] ?? null })),
    eventCount: cityEvents.length,
  };

  if (v2) {
    // Villes voisines : leurs prochains événements, à portée d'excursion.
    const nearbyEvents = upcomingEventsNearCity(city.slug).slice(0, 4);
    const nearbyImages = await Promise.all(
      nearbyEvents.map(
        async ({ event }) => (await resolveEventImage(event)) ?? null,
      ),
    );
    const nearby = nearbyEvents.flatMap((e, i) => {
      const host = getCityBySlug(e.event.citySlug);
      return host ? [{ ...e, city: host, image: nearbyImages[i] }] : [];
    });
    return (
      <V2CityPage
        locale={locale}
        dict={dict}
        data={{
          city,
          image,
          activities: explore.activities,
          activityCount: explore.activityCount,
          events: explore.events.slice(0, 4),
          nearby,
          crafts: getSavoirFaireForCity(city.slug),
          nearbyRadiusKm: NEARBY_RADIUS_KM,
        }}
        practical={
          <>
            <LiveConditionCards
              slug={city.slug}
              locale={locale}
              dict={{ weather: dict.weather, airQuality: dict.airQuality }}
            />
            <ClimateChart
              city={city}
              locale={locale}
              dict={dict}
              currentMonth={new Date().getMonth()}
            />
            <LazyCityMap
              lat={city.coordinates.lat}
              lng={city.coordinates.lng}
              label={`${dict.destinations.locationLabel} - ${city.name[locale]}`}
              pois={pois}
              locale={locale}
              dict={dict}
            />
          </>
        }
      />
    );
  }

  return (
    <article>
      <CityStickyCTA
        slug={city.slug}
        cityName={city.name[locale]}
        label={dict.destinations.addToPlanner}
        locale={locale}
      />
      <CityHero city={city} locale={locale} dict={dict} image={image} />

      <Container className="space-y-12 py-12 sm:py-16">
        <CityFacts city={city} locale={locale} dict={dict} />

        <WeatherCard weather={weather} locale={locale} dict={dict} />

        <AirQualityCard aqi={aqi} dict={dict} />

        <ClimateChart
          city={city}
          locale={locale}
          dict={dict}
          currentMonth={new Date().getMonth()}
        />

        <section>
          <h2 className="text-foreground mb-6 text-2xl font-semibold tracking-tight">
            {dict.destinations.locationLabel}
          </h2>
          <LazyCityMap
            lat={city.coordinates.lat}
            lng={city.coordinates.lng}
            label={`${dict.destinations.locationLabel} - ${city.name[locale]}`}
            pois={pois}
            locale={locale}
            dict={dict}
          />
        </section>

        <CityPOIs pois={pois} images={poiImages} locale={locale} dict={dict} />

        <CityExplore city={city} locale={locale} dict={dict} data={explore} />

        <section>
          <h2 className="text-foreground text-2xl font-semibold tracking-tight">
            {dict.destinations.overviewLabel}
          </h2>
          <p className="text-muted mt-3 max-w-2xl leading-relaxed text-pretty">
            {city.summary[locale]}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {city.tags.map((tag) => (
              <span
                key={tag}
                className="border-border text-foreground rounded-full border px-3 py-1 text-sm"
              >
                {dict.labels.tags[tag]}
              </span>
            ))}
          </div>
        </section>

        <CityHighlights city={city} locale={locale} dict={dict} />

        {/* Explorer cette ville : deep links vers activites et evenements,
            filtres URL deja appliques (city=slug). */}
        <section className="rounded-card border-border bg-surface border p-5 sm:p-6">
          <header>
            <div className="text-muted flex items-center gap-2 text-xs tracking-wide uppercase">
              <Compass className="text-accent size-3.5" />
              {dict.destinations.explore.title}
            </div>
            <p className="text-muted mt-1 text-sm">
              {dict.destinations.explore.subtitle}
            </p>
          </header>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <Link
              href={`${localizedPath("/route-planner", locale)}?mode=base&base=${city.slug}`}
              className="border-accent/40 bg-accent/5 text-foreground hover:border-accent flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <MapPinned className="text-accent size-4" />
                {dict.destinations.explore.baseStay}
              </span>
            </Link>
            <Link
              href={`${localizedPath("/activites", locale)}?city=${city.slug}`}
              className="border-border bg-background text-foreground hover:border-accent/40 flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="text-accent size-4" />
                {dict.destinations.explore.activities}
              </span>
              <span className="text-muted text-xs">{city.name[locale]}</span>
            </Link>
            <Link
              href={`${localizedPath("/events", locale)}?city=${city.slug}`}
              className="border-border bg-background text-foreground hover:border-accent/40 flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <CalendarRange className="text-accent size-4" />
                {dict.destinations.explore.events}
              </span>
              <span className="text-muted text-xs">{city.name[locale]}</span>
            </Link>
          </div>
        </section>

        <CityIdentitySection city={city} locale={locale} dict={dict} />

        <CityGallery images={gallery} title={city.name[locale]} dict={dict} />
      </Container>
    </article>
  );
}
