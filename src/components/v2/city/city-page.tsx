import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Plane,
  Plus,
  Route,
  Thermometer,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { Activity } from "@/data/activities";
import type { EventOccurrence, SinoraEvent } from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import type { WeatherSnapshot } from "@/lib/api/providers/weather";
import { localizedPath } from "@/lib/navigation";
import { ChineseCardButton } from "@/components/trip/chinese-card";
import { SubscribeCalendar } from "@/components/v2/ui/subscribe-calendar";
import { fmt, formatIsoDate } from "@/lib/format";
import { haversineKm } from "@/lib/geo";
import {
  Backdrop,
  EventRow,
  regionClass,
  SectionHead,
  Thumb,
} from "@/components/v2/ui/primitives";
import { ActivityTile } from "@/components/v2/activities/activity-tile";
import type { SavoirFaire } from "@/data/savoir-faire";
import { FamilyIcon, familyClass } from "@/components/v2/savoir-faire/family";

export interface V2CityData {
  city: City;
  image: WikiLeadImage | null;
  weather: WeatherSnapshot | null;
  activities: { activity: Activity; image: WikiLeadImage | null }[];
  activityCount: number;
  events: {
    event: SinoraEvent;
    occurrence: EventOccurrence;
    image: WikiLeadImage | null;
  }[];
  /** Événements à venir dans les villes voisines (excursion, court trajet). */
  nearby: {
    event: SinoraEvent;
    occurrence: EventOccurrence;
    distanceKm: number;
    city: City;
    image: WikiLeadImage | null;
  }[];
  nearbyRadiusKm: number;
  /** Savoir-faire de la ville, mis en avant avant les lieux. */
  crafts: SavoirFaire[];
}

/**
 * Page ville de la bêta. Les blocs « Pratique » (météo, air, climat, carte)
 * sont ceux de la page actuelle, passés en `practical`.
 */
export function V2CityPage({
  locale,
  dict,
  data,
  practical,
}: {
  locale: Locale;
  dict: Dictionary;
  data: V2CityData;
  practical: React.ReactNode;
}) {
  const t = dict.beta.city;
  const { city } = data;
  const path = (p: string) => localizedPath(p, locale);
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

  return (
    <article>
      <section className="s-photo s-gnavy flex min-h-[330px] items-end lg:min-h-[440px]">
        <Backdrop image={data.image} priority whole />
        <Link
          href={path("/destinations")}
          className="s-ib absolute top-1 left-1 text-white! lg:top-4 lg:left-6"
        >
          <ChevronLeft className="size-5" aria-hidden />
          {t.back}
        </Link>
        <div className="s-wrap flex w-full items-end gap-3.5 pb-[18px] lg:pb-10">
          <div
            lang="zh-Hans"
            aria-hidden={city.name[locale] !== city.name.zh}
            className="s-hz text-[64px] leading-[.95] lg:text-[112px]"
          >
            {city.name.zh}
          </div>
          <div>
            <h1
              className={`s-h1 text-[30px] lg:text-[56px] ${city.name[locale] === city.name.zh ? "sr-only" : ""}`}
            >
              {city.name[locale]}
            </h1>
            <span className={`s-badge mt-1.5 ${regionClass(city.region)}`}>
              {dict.labels.regions[city.region]}
            </span>
          </div>
        </div>
      </section>

      <div className="border-b border-[var(--s-bd)] bg-[var(--s-card)]">
        <div className="s-kv border-b-0 lg:mx-auto lg:max-w-[1200px]">
          <div>
            <Clock
              className="size-[18px] flex-none text-[var(--s-mut)]"
              aria-hidden
            />
            <div>
              <div className="s-xs s-mut">{t.stay}</div>
              <div className="s-sm s-b">
                {fmt(t.stayValue, {
                  min: city.recommendedStay[0],
                  max: city.recommendedStay[1],
                })}
              </div>
            </div>
          </div>
          {data.weather ? (
            <div>
              <Thermometer
                className="size-[18px] flex-none text-[var(--s-mut)]"
                aria-hidden
              />
              <div>
                <div className="s-xs s-mut">{t.now}</div>
                <div className="s-sm s-b">
                  {Math.round(data.weather.current.temperature)}°
                </div>
              </div>
            </div>
          ) : null}
          <div>
            <Plane
              className="size-[18px] flex-none text-[var(--s-mut)]"
              aria-hidden
            />
            <div>
              <div className="s-xs s-mut">{t.airport}</div>
              <div className="s-sm s-b">{city.airport}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-b border-[var(--s-bd)] bg-[var(--s-card)]">
        <nav
          className="s-tabs border-b-0 lg:mx-auto lg:max-w-[1200px]"
          aria-label={t.sections}
        >
          <a className="s-tab" href="#apercu" aria-current="page">
            {t.overview}
          </a>
          <Link
            className="s-tab"
            href={`${path("/activites")}?city=${city.slug}`}
          >
            {t.todo}
          </Link>
          <Link className="s-tab" href={`${path("/events")}?city=${city.slug}`}>
            {t.agenda}
          </Link>
          <a className="s-tab" href="#pratique">
            {t.practical}
          </a>
        </nav>
      </div>

      <div className="lg:mx-auto lg:grid lg:max-w-[1200px] lg:grid-cols-[1fr_340px] lg:gap-10 lg:px-8 xl:px-0">
        <div className="min-w-0">
          <section id="apercu" className="px-4 pt-[18px] md:px-8 lg:px-0">
            <p className="max-w-[65ch] text-pretty">{city.summary[locale]}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`${path("/route-planner")}?cities=${city.slug}`}
                className="s-btn"
              >
                <Plus className="size-[18px]" aria-hidden />
                {t.add}
              </Link>
              <Link
                href={`${path("/route-planner")}?mode=base&base=${city.slug}`}
                className="s-btn2"
              >
                <Route className="size-[18px]" aria-hidden />
                {t.baseStay}
              </Link>
              <ChineseCardButton
                place={{
                  key: `city:${city.slug}`,
                  name: city.name.zh,
                  detail: null,
                  city: null,
                  lat: city.coordinates.lat,
                  lng: city.coordinates.lng,
                }}
                dict={dict}
                className="s-btn2"
                label={dict.beta.showInChinese}
              />
              <SubscribeCalendar
                city={city.slug}
                cityName={city.name[locale]}
                locale={locale}
                dict={dict}
              />
            </div>
          </section>

          {data.crafts.length > 0 ? (
            <section className="s-sec px-4 md:px-8 lg:px-0">
              {data.crafts.map((craft) => (
                <Link
                  key={craft.slug}
                  href={path(`/savoir-faire/${craft.slug}`)}
                  className={`sf-cityblock ${familyClass(craft.family)}`}
                >
                  <span className="sf-cityicon" aria-hidden>
                    <FamilyIcon family={craft.family} className="size-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="sf-fam">{dict.savoirFaire.cityBlock}</span>
                    <span className="s-b block">{craft.name[locale]}</span>
                    <span className="s-sm s-mut line-clamp-2">
                      {craft.tagline[locale]}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 flex-none text-[var(--s-mut)]"
                    aria-hidden
                  />
                </Link>
              ))}
            </section>
          ) : null}

          {data.activities.length > 0 ? (
            <section className="s-sec">
              <div className="px-4 md:px-8 lg:px-0">
                <SectionHead
                  title={t.mustSee}
                  href={`${path("/activites")}?city=${city.slug}`}
                  linkLabel={fmt(t.allPlaces, { n: data.activityCount })}
                />
              </div>
              <div className="s-rail lg:grid! lg:grid-cols-3 lg:overflow-visible! lg:px-0!">
                {data.activities.map(({ activity, image }) => {
                  const km = haversineKm(
                    city.coordinates,
                    activity.coordinates,
                  );
                  return (
                    <Link
                      key={activity.slug}
                      href={path(`/activites/${activity.slug}`)}
                      className="s-acard"
                      style={{ flexBasis: 190 }}
                    >
                      <Thumb
                        image={image}
                        className="block h-[124px] w-full object-cover"
                        fill
                        fallback={(p) => (
                          <ActivityTile
                            category={activity.category}
                            hanzi={activity.title.zh}
                            className={`${p.className} rounded-none`}
                          />
                        )}
                      />
                      <div className="s-p">
                        <div className="s-xs s-mut">
                          {dict.activities.categories[activity.category]}
                        </div>
                        <div className="s-b mt-[3px] line-clamp-2">
                          {activity.title[locale]}
                        </div>
                        <div className="s-xs s-mut mt-0.5">
                          {km < 1
                            ? t.center
                            : fmt(t.fromCenter, { km: nf.format(km) })}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}

          <section className="s-sec px-4 md:px-8 lg:px-0">
            <SectionHead
              title={t.upcoming}
              href={`${path("/events")}?city=${city.slug}`}
              linkLabel={t.agenda}
            />
            {data.events.length > 0 ? (
              <div className="s-card s-stack">
                {data.events.map(({ event, occurrence, image }) => (
                  <EventRow
                    key={event.slug}
                    href={path(`/events/${event.slug}`)}
                    day={formatIsoDate(occurrence.start, locale, {
                      day: "numeric",
                    })}
                    weekday={formatIsoDate(occurrence.start, locale, {
                      month: "short",
                    })}
                    title={event.title[locale]}
                    place={event.venue?.[locale] ?? city.name[locale]}
                    kind={dict.events.categories[event.category]}
                    region={city.region}
                    image={image}
                  />
                ))}
              </div>
            ) : (
              <p className="s-card s-mut p-4">{t.noEvents}</p>
            )}
          </section>

          {data.nearby.length > 0 ? (
            <section className="s-sec px-4 md:px-8 lg:px-0">
              <SectionHead
                title={fmt(t.nearby, { city: city.name[locale] })}
                href={`${path("/events")}?city=${city.slug}&radius=${data.nearbyRadiusKm}`}
                linkLabel={t.nearbyAll}
              />
              <div className="s-card s-stack">
                {data.nearby.map(
                  ({ event, occurrence, distanceKm, city: host, image }) => (
                    <EventRow
                      key={event.slug}
                      href={path(`/events/${event.slug}`)}
                      day={formatIsoDate(occurrence.start, locale, {
                        day: "numeric",
                      })}
                      weekday={formatIsoDate(occurrence.start, locale, {
                        month: "short",
                      })}
                      title={event.title[locale]}
                      place={fmt(t.nearbyPlace, {
                        city: host.name[locale],
                        km: nf.format(distanceKm),
                      })}
                      kind={dict.events.categories[event.category]}
                      region={host.region}
                      image={image}
                    />
                  ),
                )}
              </div>
            </section>
          ) : null}
        </div>

        {city.highlights.length > 0 ? (
          <aside className="s-sec px-4 md:px-8 lg:px-0">
            <SectionHead title={t.highlights} as="h2" />
            <ul className="s-card s-stack">
              {city.highlights.map((h) => (
                <li key={h.name.en} className="s-lrow">
                  <span className="s-b">{h.name[locale]}</span>
                  <span className="s-sm s-mut">
                    {dict.labels.highlightKinds[h.kind]}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>

      <section id="pratique" className="s-sec s-wrap scroll-mt-20 pb-8">
        <SectionHead title={t.practical} />
        <div className="space-y-6">{practical}</div>
      </section>
    </article>
  );
}
