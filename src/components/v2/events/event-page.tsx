import Link from "next/link";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  Sparkles,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { EventOccurrence, SinoraEvent } from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { formatDateRange, formatIsoDate } from "@/lib/format";
import { MapNavigationMenu } from "@/components/ui/map-navigation-menu";
import { EventShareButton } from "@/components/events/event-share";
import { ChineseCardButton } from "@/components/trip/chinese-card";
import type { SimilarEntry } from "@/components/events/event-detail";
import {
  EventRow,
  PhotoHero,
  regionClass,
  SectionHead,
} from "@/components/v2/ui/primitives";

/** Page Commons d'un fichier donné en Special:FilePath, pour le crédit. */
function commonsPage(url: string): string {
  const match = url.match(/Special:FilePath\/([^?#]+)/i);
  return match ? `https://commons.wikimedia.org/wiki/File:${match[1]}` : url;
}

/** Nom de domaine lisible d'un lien externe. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Clock;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 bg-[var(--s-card)] px-3 py-2.5">
      <Icon
        className="mt-0.5 size-[18px] flex-none text-[var(--s-mut)]"
        aria-hidden
      />
      <div className="min-w-0">
        <div className="s-xs s-mut">{label}</div>
        <div className="s-sm">{children}</div>
      </div>
    </div>
  );
}

export function V2EventPage({
  event,
  occurrence,
  city,
  cover,
  similar,
  locale,
  dict,
}: {
  event: SinoraEvent;
  occurrence: EventOccurrence;
  city: City | undefined;
  cover: WikiLeadImage | null;
  similar: SimilarEntry[];
  locale: Locale;
  dict: Dictionary;
}) {
  const ev = dict.events;
  const d = ev.detail;
  const path = (p: string) => localizedPath(p, locale);
  const params = new URLSearchParams({
    cities: event.citySlug,
    eventStart: occurrence.start,
    eventEnd: occurrence.end,
    eventSlug: event.slug,
  });
  const plannerHref = `${path("/route-planner")}?${params.toString()}`;
  const today = new Date().toISOString().slice(0, 10);
  const ongoing = occurrence.start <= today && occurrence.end >= today;
  const days =
    Math.round(
      (Date.parse(occurrence.end) - Date.parse(occurrence.start)) / 86_400_000,
    ) + 1;
  const upcomingDates = event.occurrences.filter((o) => o.end >= today);
  const coords = event.coordinates ?? city?.coordinates;
  const address = event.address?.zh;
  const chinesePlace = coords
    ? {
        key: `event:${event.slug}`,
        name: event.venue?.zh || event.title.zh || event.title[locale],
        detail:
          address && /[\u4e00-\u9fff]/.test(address)
            ? address
            : event.venue?.zh && event.title.zh
              ? event.title.zh
              : null,
        city: city?.name.zh ?? null,
        lat: coords.lat,
        lng: coords.lng,
      }
    : null;

  const practical = (
    <div className="s-card s-stack">
      {event.venue ? (
        <InfoRow icon={MapPin} label={d.venue}>
          {event.venue[locale]}
        </InfoRow>
      ) : null}
      {event.address ? (
        <InfoRow icon={MapPin} label={d.address}>
          {event.address[locale]}
        </InfoRow>
      ) : null}
      {event.nearestMetro ? (
        <InfoRow icon={TrainFront} label={d.metro}>
          {event.nearestMetro[locale]}
        </InfoRow>
      ) : null}
      {event.priceInfo ? (
        <InfoRow icon={Ticket} label={d.price}>
          {event.priceInfo[locale]}
        </InfoRow>
      ) : null}
      {event.durationHint ? (
        <InfoRow icon={Clock} label={d.duration}>
          {event.durationHint[locale]}
        </InfoRow>
      ) : null}
      <div className="p-3">
        <MapNavigationMenu
          place={{
            name: event.venue ? event.venue[locale] : event.title[locale],
            city: city ? city.name[locale] : event.citySlug,
            address: event.address?.[locale],
            lat: event.coordinates?.lat ?? city?.coordinates.lat ?? 0,
            lng: event.coordinates?.lng ?? city?.coordinates.lng ?? 0,
          }}
          buttonLabel={dict.maps.button}
          title={dict.maps.title}
          chinaHint={dict.maps.chinaHint}
        />
      </div>
    </div>
  );

  return (
    <article className="pb-8">
      <PhotoHero
        image={cover}
        caption={event.imageIllustration ? d.illustrationNote : undefined}
        credit={
          event.imageCredit && event.imageUrl
            ? { text: event.imageCredit, href: commonsPage(event.imageUrl) }
            : undefined
        }
        back={{ href: path("/events"), label: d.backToList }}
      >
        <div className="flex flex-wrap gap-1.5">
          <span className="s-tag">{ev.categories[event.category]}</span>
          {ongoing ? <span className="s-tag s-glass">{d.ongoing}</span> : null}
        </div>
        <h1 className="s-h1 mt-2 max-w-[24ch] text-white">
          {event.title[locale]}
        </h1>
        <p className="s-sm mt-1.5 text-[#dfe6f0]">
          {[city?.name[locale], event.venue?.[locale]]
            .filter(Boolean)
            .join(", ")}
        </p>
      </PhotoHero>

      <div className="border-b border-[var(--s-bd)] bg-[var(--s-card)]">
        <div className="s-kv border-b-0 lg:mx-auto lg:max-w-[1200px]">
          <div>
            <CalendarDays
              className="size-[18px] flex-none text-[var(--s-mut)]"
              aria-hidden
            />
            <div className="min-w-0">
              <div className="s-xs s-mut">{d.datesLabel}</div>
              <div className="s-sm s-b">
                {formatDateRange(occurrence.start, occurrence.end, locale)}
              </div>
            </div>
          </div>
          <div>
            <Users
              className="size-[18px] flex-none text-[var(--s-mut)]"
              aria-hidden
            />
            <div className="min-w-0">
              <div className="s-xs s-mut">{d.crowdLabel}</div>
              <div className="s-sm s-b">{ev.crowdLabels[event.crowd]}</div>
            </div>
          </div>
          <div>
            <Clock
              className="size-[18px] flex-none text-[var(--s-mut)]"
              aria-hidden
            />
            <div className="min-w-0">
              <div className="s-xs s-mut">{d.durationLabel}</div>
              <div className="s-sm s-b">
                {days === 1
                  ? d.durationOne
                  : d.durationMany.replace("{n}", String(days))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:mx-auto lg:grid lg:max-w-[1200px] lg:grid-cols-[1fr_360px] lg:gap-10 lg:px-8 xl:px-0">
        <div className="min-w-0 px-4 md:px-8 lg:px-0">
          <div className="flex flex-wrap gap-2 pt-4">
            <Link href={plannerHref} className="s-btn">
              <Plus className="size-[18px]" aria-hidden />
              {d.addToTrip}
            </Link>
            <Link href={`${plannerHref}&optimizeAround=1`} className="s-btn2">
              <Sparkles className="size-[18px]" aria-hidden />
              {d.optimizeAround}
            </Link>
            <EventShareButton
              title={event.title[locale]}
              label={d.share}
              copiedLabel={d.shareCopied}
            />
            {chinesePlace ? (
              <ChineseCardButton
                place={chinesePlace}
                dict={dict}
                className="s-btn2"
                label={dict.beta.showInChinese}
              />
            ) : null}
          </div>

          <section className="s-sec">
            <SectionHead title={d.about} />
            <p className="max-w-[65ch] text-pretty">{event.summary[locale]}</p>
            {event.longDescription ? (
              <p className="s-mut mt-3 max-w-[65ch] text-pretty">
                {event.longDescription[locale]}
              </p>
            ) : null}
          </section>

          {event.highlights && event.highlights.length > 0 ? (
            <section className="s-sec">
              <SectionHead title={d.highlights} />
              <ul className="s-card s-stack">
                {event.highlights.map((h, i) => (
                  <li key={i} className="s-lrow justify-start!">
                    {h[locale]}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {event.practicalTips && event.practicalTips.length > 0 ? (
            <section className="s-sec">
              <SectionHead title={d.practicalTips} />
              <ul className="s-card s-stack">
                {event.practicalTips.map((tip, i) => (
                  <li key={i} className="s-lrow s-sm justify-start!">
                    {tip[locale]}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="s-sec lg:hidden">
            <SectionHead title={d.practical} />
            {practical}
          </section>

          {upcomingDates.length > 1 ? (
            <section className="s-sec">
              <SectionHead title={d.allDates} />
              <ul className="s-card s-stack">
                {upcomingDates.map((o) => (
                  <li key={o.start} className="s-lrow">
                    <span className="s-b">
                      {formatDateRange(o.start, o.end, locale)}{" "}
                      {formatIsoDate(o.start, locale, { year: "numeric" })}
                    </span>
                    {o.estimated ? <span className="s-xs s-mut">≈</span> : null}
                  </li>
                ))}
              </ul>
              {upcomingDates.some((o) => o.estimated) ? (
                <p className="s-xs s-mut mt-2">{d.estimatedNote}</p>
              ) : null}
            </section>
          ) : null}

          {event.externalLinks && event.externalLinks.length > 0 ? (
            <section className="s-sec">
              <SectionHead title={d.links} />
              <ul className="s-card s-stack">
                {event.externalLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="s-lrow"
                    >
                      <span className="s-b text-[var(--s-navy)]">
                        {hostOf(link.url)}
                      </span>
                      <ExternalLink
                        className="size-[18px] text-[var(--s-mut)]"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {similar.length > 0 ? (
            <section className="s-sec">
              <SectionHead title={d.similar} />
              <div className="s-card s-stack">
                {similar.map((s) => (
                  <EventRow
                    key={s.event.slug}
                    href={path(`/events/${s.event.slug}`)}
                    day={formatIsoDate(s.occurrence.start, locale, {
                      day: "numeric",
                    })}
                    weekday={formatIsoDate(s.occurrence.start, locale, {
                      month: "short",
                    })}
                    title={s.event.title[locale]}
                    place={s.city?.name[locale] ?? s.event.citySlug}
                    kind={ev.categories[s.event.category]}
                    region={s.city?.region ?? "centre"}
                    image={s.image}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="hidden pt-4 lg:block">
          <div className="sticky top-[84px] space-y-3">
            <h2 className="s-h2">{d.practical}</h2>
            {practical}
            {city ? (
              <Link
                href={path(`/destinations/${city.slug}`)}
                className="s-card s-lrow"
              >
                <span className="flex items-center gap-2">
                  <span
                    lang="zh-Hans"
                    className="s-hz text-[22px] text-[var(--s-navy)]"
                  >
                    {city.name.zh}
                  </span>
                  {city.name[locale] !== city.name.zh ? (
                    <span className="s-b">{city.name[locale]}</span>
                  ) : null}
                </span>
                <span className={`s-badge ${regionClass(city.region)}`}>
                  {dict.labels.regions[city.region]}
                </span>
              </Link>
            ) : null}
          </div>
        </aside>
      </div>
    </article>
  );
}
