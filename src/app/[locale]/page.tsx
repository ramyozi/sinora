import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, getFeaturedCities } from "@/data/cities";
import { getAllEvents, type SinoraEvent } from "@/data/events";
import {
  getAllActivities,
  type Activity,
  type ActivityCategory,
} from "@/data/activities";
import { sortByEditorialScore } from "@/data/activities/scoring";
import { localTodayIso } from "@/lib/format";
import {
  getWikiLeadImage,
  imageFromUrl,
  type WikiLeadImage,
} from "@/lib/api/providers/wiki-image";
import {
  eventsInMonth,
  nextHighlight,
  upcomingEventCount,
  upcomingHighlights,
} from "@/lib/home-highlights";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { Themes } from "@/components/home/themes";
import { Cities } from "@/components/home/cities";
import { CtaBand } from "@/components/home/cta-band";

// Les apercus (temps fort, evenements du mois) suivent la date du jour.
export const revalidate = 3600;

/** Un thème n'est montré qu'à partir de ce nombre d'activités. */
const MIN_THEME_ACTIVITIES = 10;
const MAX_THEMES = 6;

async function activityImage(
  activity: Activity | undefined,
): Promise<WikiLeadImage | null> {
  if (!activity) return null;
  if (activity.coverImageUrl) {
    return imageFromUrl(
      activity.coverImageUrl,
      activity.coverImageAttribution ?? "",
    );
  }
  return activity.coverWikiTitle
    ? getWikiLeadImage(activity.coverWikiTitle)
    : null;
}

/** Première image disponible parmi les meilleures activités d'un thème. */
async function firstImage(list: Activity[]): Promise<WikiLeadImage | null> {
  const candidates = list
    .filter((a) => a.coverImageUrl || a.coverWikiTitle)
    .slice(0, 4);
  for (const activity of candidates) {
    const image = await activityImage(activity);
    if (image) return image;
  }
  return null;
}

async function eventImage(
  event: SinoraEvent,
  hostWikiTitle: string | undefined,
): Promise<WikiLeadImage | null> {
  if (event.wikiTitle) {
    const image = await getWikiLeadImage(event.wikiTitle);
    if (image) return image;
  }
  if (event.imageUrl) {
    return { url: event.imageUrl, width: 0, height: 0, articleUrl: "" };
  }
  return hostWikiTitle ? getWikiLeadImage(hostWikiTitle) : null;
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const today = localTodayIso();
  const events = getAllEvents();
  const cities = getAllCities();
  const activities = getAllActivities();
  const highlight = nextHighlight(events, today);

  // Thèmes : seulement les catégories assez fournies, chacune illustrée par
  // sa meilleure activité.
  const byCategory = new Map<ActivityCategory, Activity[]>();
  for (const a of sortByEditorialScore(activities)) {
    const list = byCategory.get(a.category) ?? [];
    list.push(a);
    byCategory.set(a.category, list);
  }
  const themeCategories = [...byCategory.entries()]
    .filter(([, list]) => list.length >= MIN_THEME_ACTIVITIES)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, MAX_THEMES);

  const featured = getFeaturedCities().slice(0, 3);
  const upcoming = upcomingHighlights(events, today, 3);

  const [themeImages, mosaicImages, upcomingImages] = await Promise.all([
    Promise.all(themeCategories.map(([, list]) => firstImage(list))),
    Promise.all(featured.map((city) => getWikiLeadImage(city.wikiTitle))),
    Promise.all(
      upcoming.map(({ event }) =>
        eventImage(
          event,
          cities.find((c) => c.slug === event.citySlug)?.wikiTitle,
        ),
      ),
    ),
  ]);

  return (
    <>
      <Hero
        locale={locale}
        dict={dict}
        data={{
          cityCount: cities.length,
          upcomingEvents: upcomingEventCount(events, today),
          activityCount: activities.length,
          highlight,
          highlightCity: highlight
            ? (cities.find((c) => c.slug === highlight.event.citySlug)?.name[
                locale
              ] ?? null)
            : null,
          month: today.slice(0, 7),
          monthEvents: eventsInMonth(events, today.slice(0, 7)),
          mosaic: featured.map((city, i) => ({
            slug: city.slug,
            name: city.name[locale],
            image: mosaicImages[i] ?? null,
          })),
        }}
      />
      <HowItWorks locale={locale} dict={dict} />
      <UpcomingEvents
        locale={locale}
        dict={dict}
        entries={upcoming.map((h, i) => ({
          ...h,
          image: upcomingImages[i] ?? null,
          cityName:
            cities.find((c) => c.slug === h.event.citySlug)?.name[locale] ??
            null,
        }))}
      />
      <Themes
        locale={locale}
        dict={dict}
        themes={themeCategories.map(([category, list], i) => ({
          category,
          count: list.length,
          image: themeImages[i] ?? null,
        }))}
      />
      <Cities locale={locale} dict={dict} />
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
