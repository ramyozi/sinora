import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities } from "@/data/cities";
import { getAllEvents } from "@/data/events";
import { getAllActivities, type ActivityCategory } from "@/data/activities";
import { localTodayIso } from "@/lib/format";
import {
  eventsInMonth,
  nextHighlight,
  upcomingEventCount,
} from "@/lib/home-highlights";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Features } from "@/components/home/features";
import { Themes } from "@/components/home/themes";
import { Cities } from "@/components/home/cities";
import { CtaBand } from "@/components/home/cta-band";

// Les apercus (temps fort, evenements du mois) suivent la date du jour.
export const revalidate = 3600;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const today = localTodayIso();
  const events = getAllEvents();
  const cities = getAllCities();
  const activities = getAllActivities();
  const highlight = nextHighlight(events, today);

  const counts = new Map<ActivityCategory, number>();
  for (const a of activities) {
    counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
  }
  const themes = [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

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
        }}
      />
      <HowItWorks dict={dict} />
      <Features dict={dict} />
      <Themes locale={locale} dict={dict} themes={themes} />
      <Cities locale={locale} dict={dict} />
      <CtaBand locale={locale} dict={dict} />
    </>
  );
}
