import Link from "next/link";
import { Rail } from "@/components/ui/rail";
import { ArrowRight, CalendarDays, Compass } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { Activity } from "@/data/activities";
import { computeEditorialScore } from "@/data/activities/scoring";
import type { EventOccurrence, SinoraEvent } from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { ActivityCard } from "@/components/activities/activity-card";
import { EventCard } from "@/components/events/event-card";

export interface CityExploreData {
  activities: { activity: Activity; image: WikiLeadImage | null }[];
  activityCount: number;
  events: {
    event: SinoraEvent;
    occurrence: EventOccurrence;
    image: WikiLeadImage | null;
  }[];
  eventCount: number;
}

// Activités et prochains événements de la ville, directement sur sa page.
export function CityExplore({
  city,
  locale,
  dict,
  data,
}: {
  city: City;
  locale: Locale;
  dict: Dictionary;
  data: CityExploreData;
}) {
  const t = dict.destinations.explore;
  const name = city.name[locale];
  return (
    <>
      <section aria-labelledby="city-activities">
        <SectionHeader
          id="city-activities"
          icon={<Compass className="size-5" aria-hidden />}
          title={fmt(t.activitiesTitle, { city: name })}
          href={`${localizedPath("/activites", locale)}?city=${city.slug}`}
          cta={fmt(t.allActivities, { n: data.activityCount })}
          show={data.activityCount > data.activities.length}
        />
        {data.activities.length > 0 ? (
          <Rail className="mt-6" label={fmt(t.activitiesTitle, { city: name })}>
            {data.activities.map(({ activity, image }) => (
              <ActivityCard
                key={activity.slug}
                activity={activity}
                image={image}
                cityName={name}
                locale={locale}
                dict={dict}
                score={computeEditorialScore(activity)}
                layout="stacked"
              />
            ))}
          </Rail>
        ) : (
          <Empty text={t.noActivities} />
        )}
      </section>

      <section aria-labelledby="city-events">
        <SectionHeader
          id="city-events"
          icon={<CalendarDays className="size-5" aria-hidden />}
          title={fmt(t.eventsTitle, { city: name })}
          href={`${localizedPath("/events", locale)}?city=${city.slug}`}
          cta={fmt(t.allEvents, { n: data.eventCount })}
          show={data.eventCount > data.events.length}
        />
        {data.events.length > 0 ? (
          <Rail className="mt-6" label={fmt(t.eventsTitle, { city: name })}>
            {data.events.map(({ event, occurrence, image }) => (
              <EventCard
                key={`${event.slug}-${occurrence.start}`}
                event={event}
                occurrence={occurrence}
                city={city}
                image={image}
                locale={locale}
                dict={dict}
                layout="stacked"
              />
            ))}
          </Rail>
        ) : (
          <Empty text={t.noEvents} />
        )}
      </section>
    </>
  );
}

function SectionHeader({
  id,
  icon,
  title,
  href,
  cta,
  show,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  href: string;
  cta: string;
  show: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2
        id={id}
        className="text-foreground flex items-center gap-2 text-2xl font-semibold tracking-tight"
      >
        <span className="text-accent">{icon}</span>
        {title}
      </h2>
      {show && (
        <Link
          href={href}
          className="text-accent inline-flex items-center gap-1 text-sm font-medium hover:underline"
        >
          {cta}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-card border-border bg-surface text-muted mt-6 border p-5 text-sm">
      {text}
    </p>
  );
}
