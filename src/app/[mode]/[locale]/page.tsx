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
import { resolveEventImage } from "@/lib/event-image";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { Themes } from "@/components/home/themes";
import { Cities } from "@/components/home/cities";
import { CtaBand } from "@/components/home/cta-band";
import { V2Home } from "@/components/v2/home/home";
import { modeOf } from "@/lib/render-mode";
import { getSeason } from "@/lib/season-theme.server";
import { hasOwnPhoto } from "@/data/activities/illustrations";

// Les apercus (temps fort, evenements du mois) suivent la date du jour.
export const revalidate = 86400;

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
  const candidates = list.filter(hasOwnPhoto).slice(0, 4);
  for (const activity of candidates) {
    const image = await activityImage(activity);
    if (image) return image;
  }
  return null;
}

function eventImage(event: SinoraEvent, hostWikiTitle: string | undefined) {
  return resolveEventImage(event, hostWikiTitle);
}

export default async function HomePage({
  params,
}: PageProps<"/[mode]/[locale]">) {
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

  const mode = await modeOf(params);
  if (mode.ui === "v2") {
    const signCities = getFeaturedCities().slice(0, 6);
    const placesByCity = new Map<string, number>();
    for (const a of activities) {
      placesByCity.set(a.citySlug, (placesByCity.get(a.citySlug) ?? 0) + 1);
    }
    const monthEvents = upcomingHighlights(events, today, 4, 45);
    const v2Themes = themeCategories.slice(0, 4);
    const [season, signImages, eventImages, v2ThemeImages] = await Promise.all([
      getSeason(mode),
      Promise.all(signCities.map((c) => getWikiLeadImage(c.wikiTitle))),
      Promise.all(
        monthEvents.map(({ event }) =>
          eventImage(
            event,
            cities.find((c) => c.slug === event.citySlug)?.wikiTitle,
          ),
        ),
      ),
      Promise.all(v2Themes.map(([, list]) => firstImage(list))),
    ]);
    return (
      <V2Home
        locale={locale}
        dict={dict}
        data={{
          today,
          season,
          cityCount: cities.length,
          activityCount: activities.length,
          hero: signImages[0] ?? null,
          quickCities: signCities.slice(0, 4).map((c) => ({
            slug: c.slug,
            name: c.name[locale],
          })),
          signs: signCities.map((city, i) => ({
            city,
            places: placesByCity.get(city.slug) ?? 0,
            image: signImages[i] ?? null,
          })),
          events: monthEvents.map((h, i) => ({
            ...h,
            image: eventImages[i] ?? null,
            city: cities.find((c) => c.slug === h.event.citySlug) ?? null,
          })),
          themes: v2Themes.map(([category, list], i) => ({
            category,
            count: list.length,
            image: v2ThemeImages[i] ?? null,
          })),
        }}
      />
    );
  }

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
