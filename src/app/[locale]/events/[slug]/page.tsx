import type { Metadata } from "next";
import { withSocial } from "@/lib/page-metadata";
import { notFound, permanentRedirect } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, getCityBySlug, type City } from "@/data/cities";
import {
  getAllEvents,
  EVENT_SLUG_REDIRECTS,
  getEventBySlug,
  getSimilarEvents,
  type SinoraEvent,
} from "@/data/events";
import { getWikiLeadImage } from "@/lib/api/providers/wiki-image";
import { relevantOccurrence } from "@/data/events/relevant";
import { resolveEventImage } from "@/lib/event-image";
import { Container } from "@/components/ui/container";
import {
  EventDetail,
  type SimilarEntry,
} from "@/components/events/event-detail";
import { V2EventPage } from "@/components/v2/events/event-page";
import { getUi } from "@/lib/ui-version.server";

// Pre-genere chaque page evenement pour les trois langues.
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllEvents({ editions: true }).map((e) => ({ locale, slug: e.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const event = getEventBySlug(slug);
  if (!event) return {};
  const photo = await resolveImage(event, getCityBySlug(event.citySlug));
  return withSocial(
    locale,
    {
      title: `${event.title[locale]} - Sinora`,
      description: event.summary[locale],
      alternates: { canonical: `/${locale}/events/${slug}` },
    },
    photo ? { url: photo.url, alt: event.title[locale] } : null,
  );
}

// Photo choisie, sinon article Wikipédia, sinon ville hôte.
function resolveImage(event: SinoraEvent, host: City | undefined) {
  return resolveEventImage(event, host?.wikiTitle);
}

export default async function EventPage({
  params,
}: PageProps<"/[locale]/events/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const event = getEventBySlug(slug);
  if (!event) {
    if (slug in EVENT_SLUG_REDIRECTS) {
      const target = EVENT_SLUG_REDIRECTS[slug];
      permanentRedirect(
        target ? `/${locale}/events/${target}` : `/${locale}/events`,
      );
    }
    notFound();
  }
  const dict = await getDictionary(locale);

  const cityBySlug = new Map(getAllCities().map((c) => [c.slug, c]));
  const city = cityBySlug.get(event.citySlug);
  const occurrence = relevantOccurrence(event);

  // Images : couverture + galerie, en parallele.
  const [cover, ...gallery] = await Promise.all([
    resolveImage(event, city),
    ...(event.galleryWikiTitles ?? []).map((t) => getWikiLeadImage(t)),
  ]);
  const galleryImages = gallery.filter((img): img is NonNullable<typeof img> =>
    Boolean(img),
  );

  // Evenements similaires + leurs images.
  const similarEvents = getSimilarEvents(event, 3);
  const similarImages = await Promise.all(
    similarEvents.map((e) => resolveImage(e, cityBySlug.get(e.citySlug))),
  );
  const similar: SimilarEntry[] = similarEvents.map((e, i) => ({
    event: e,
    occurrence: relevantOccurrence(e),
    city: cityBySlug.get(e.citySlug),
    image: similarImages[i] ?? null,
  }));

  if ((await getUi()) === "v2") {
    return (
      <V2EventPage
        event={event}
        occurrence={occurrence}
        city={city}
        cover={cover ?? null}
        similar={similar}
        locale={locale}
        dict={dict}
      />
    );
  }

  return (
    <Container className="py-5 sm:py-12">
      <EventDetail
        event={event}
        occurrence={occurrence}
        city={city}
        cover={cover ?? null}
        gallery={galleryImages}
        similar={similar}
        locale={locale}
        dict={dict}
      />
    </Container>
  );
}
