import Link from "next/link";
import {
  ChevronRight,
  FileText,
  Search,
  Smartphone,
  Wallet,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { ActivityCategory } from "@/data/activities";
import type { Highlight } from "@/lib/home-highlights";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import type { ActiveSeason } from "@/lib/season-theme";
import { SeasonBanner } from "@/components/v2/season/season-banner";
import { ResumeTrip } from "@/components/v2/home/resume-trip";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import {
  Backdrop,
  CitySign,
  EventRow,
  PhotoCard,
  SectionHead,
} from "@/components/v2/ui/primitives";

export interface V2HomeData {
  today: string;
  season: ActiveSeason | null;
  cityCount: number;
  activityCount: number;
  hero: WikiLeadImage | null;
  quickCities: { slug: string; name: string }[];
  signs: { city: City; places: number; image: WikiLeadImage | null }[];
  events: (Highlight & { image: WikiLeadImage | null; city: City | null })[];
  themes: {
    category: ActivityCategory;
    count: number;
    image: WikiLeadImage | null;
  }[];
}

export function V2Home({
  locale,
  dict,
  data,
}: {
  locale: Locale;
  dict: Dictionary;
  data: V2HomeData;
}) {
  const t = dict.beta.home;
  const month = formatIsoDate(data.today, locale, { month: "long" });
  const path = (p: string) => localizedPath(p, locale);
  const nf = new Intl.NumberFormat(locale);

  return (
    <div className="pb-6">
      <section className="s-photo s-gnavy flex min-h-[470px] items-end lg:min-h-[560px]">
        <Backdrop image={data.hero} priority />
        <div className="s-wrap w-full pt-24 pb-[22px] lg:pb-14">
          <p className="s-sm mb-1.5 text-[#dfe6f0]">
            {fmt(t.kicker, {
              cities: data.cityCount,
              places: nf.format(data.activityCount),
            })}
          </p>
          <h1 className="s-h1 max-w-[14ch] text-white lg:max-w-[22ch]">
            {fmt(t.title, { month })}
          </h1>
          <form
            action={path("/destinations")}
            role="search"
            className="s-field mt-4 max-w-xl"
          >
            <Search className="size-[22px] flex-none" aria-hidden />
            <input
              type="search"
              name="q"
              placeholder={t.search}
              aria-label={t.searchLabel}
            />
          </form>
          <div className="s-chips mt-3">
            {data.quickCities.map((c) => (
              <Link
                key={c.slug}
                href={path(`/destinations/${c.slug}`)}
                className="s-pill"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ResumeTrip locale={locale} dict={dict} />

      {data.season ? (
        <section className="s-sec s-wrap">
          <SeasonBanner season={data.season} locale={locale} dict={dict} />
        </section>
      ) : null}

      <section className="s-sec">
        <div className="s-wrap">
          <SectionHead
            title={t.citiesTitle}
            href={path("/destinations")}
            linkLabel={t.allCities}
          />
        </div>
        <div className="s-rail s-rail-grid">
          {data.signs.map(({ city, places, image }) => (
            <CitySign
              key={city.slug}
              href={path(`/destinations/${city.slug}`)}
              hanzi={city.name.zh}
              name={city.name[locale]}
              sub={fmt(t.places, { n: places })}
              region={city.region}
              regionLabel={dict.labels.regions[city.region]}
              image={image}
            />
          ))}
        </div>
      </section>

      <div className="s-wrap lg:grid lg:grid-cols-[1.25fr_1fr] lg:gap-8">
        <section className="s-sec">
          <SectionHead
            title={fmt(t.inMonth, { month })}
            href={path("/events")}
            linkLabel={t.agenda}
          />
          {data.events.length > 0 ? (
            <div className="s-card s-stack">
              {data.events.map(({ event, occurrence, image, city }) => (
                <EventRow
                  key={event.slug}
                  href={path(`/events/${event.slug}`)}
                  day={formatIsoDate(occurrence.start, locale, {
                    day: "numeric",
                  })}
                  weekday={formatIsoDate(occurrence.start, locale, {
                    weekday: "short",
                  })}
                  title={event.title[locale]}
                  place={[city?.name[locale], event.venue?.[locale]]
                    .filter(Boolean)
                    .join(", ")}
                  kind={dict.events.categories[event.category]}
                  region={city?.region ?? "centre"}
                  image={image}
                />
              ))}
            </div>
          ) : (
            <p className="s-card s-mut p-4">{t.noEvents}</p>
          )}
        </section>

        <section className="s-sec">
          <SectionHead title={t.wants} />
          <div className="s-grid s-g2">
            {data.themes.map(({ category, count, image }) => (
              <PhotoCard
                key={category}
                href={`${path("/activites")}?category=${category}`}
                title={dict.activities.categories[category]}
                sub={fmt(t.addresses, { n: count })}
                image={image}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="s-sec s-wrap">
        <Link
          href={path("/preparer")}
          className="s-card s-gnavy block border-0 p-[18px] text-white lg:p-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="s-h2 text-white">{t.prepTitle}</h2>
            <ChevronRight className="size-[22px]" aria-hidden />
          </div>
          <p className="s-sm mt-1 text-[#b9c6da]">{t.prepText}</p>
          <div className="s-sm mt-3.5 flex gap-4">
            <span className="flex items-center gap-1.5">
              <FileText className="size-[18px]" aria-hidden />
              {t.visa}
            </span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="size-[18px]" aria-hidden />
              {t.esim}
            </span>
            <span className="flex items-center gap-1.5">
              <Wallet className="size-[18px]" aria-hidden />
              {t.pay}
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
