import {
  RemoteImage,
  ResponsiveRemoteImage,
} from "@/components/ui/remote-image";
import { onImageBadge } from "@/lib/badge";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarRange,
  Clock,
  Compass,
  ExternalLink,
  Flame,
  Lightbulb,
  MapPin,
  Route,
  Sparkles,
  Ticket,
  TrainFront,
  Users,
  UsersRound,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type {
  EventCategory,
  EventCrowd,
  EventOccurrence,
  SinoraEvent,
} from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { MapNavigationMenu } from "@/components/ui/map-navigation-menu";
import { EventShareButton } from "./event-share";

const categoryColor: Record<EventCategory, string> = {
  festival: "bg-accent/15 text-accent",
  religious: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  food: "bg-amber-500/15 text-amber-800 dark:text-amber-400",
  music: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  sport: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-400",
  national: "bg-red-500/15 text-red-700 dark:text-red-400",
  lantern: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
  "ice-snow": "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  art: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400",
  tech: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400",
};

const crowdDots: Record<EventCrowd, string> = {
  calme: "•",
  modere: "••",
  dense: "•••",
  extreme: "••••",
};

export interface SimilarEntry {
  event: SinoraEvent;
  occurrence: EventOccurrence;
  city: City | undefined;
  image: WikiLeadImage | null;
}

interface Props {
  event: SinoraEvent;
  /** Occurrence pertinente (en cours ou la plus proche). */
  occurrence: EventOccurrence;
  city: City | undefined;
  cover: WikiLeadImage | null;
  gallery: WikiLeadImage[];
  similar: SimilarEntry[];
  locale: Locale;
  dict: Dictionary;
}

function localeTag(locale: Locale): string {
  return locale === "zh" ? "zh-CN" : locale === "en" ? "en-GB" : "fr-FR";
}

// Formate une plage de dates en libelle lisible.
function formatRange(start: string, end: string, locale: Locale): string {
  const tag = localeTag(locale);
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString(tag, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  return start === end ? fmt(start) : `${fmt(start)} - ${fmt(end)}`;
}

// Page detail immersive d'un evenement : hero, faits cles, programme, infos
// pratiques, localisation, galerie et evenements similaires.
export function EventDetail({
  event,
  occurrence,
  city,
  cover,
  gallery,
  similar,
  locale,
  dict,
}: Props) {
  const ev = dict.events;
  const d = ev.detail;

  // Lien planner : pre-remplit l'itineraire avec la ville hote et la fenetre
  // de l'evenement (meme contrat que les cartes evenement).
  const params = new URLSearchParams({
    cities: event.citySlug,
    eventStart: occurrence.start,
    eventEnd: occurrence.end,
    eventSlug: event.slug,
  });
  const plannerHref = `${localizedPath("/route-planner", locale)}?${params.toString()}`;
  const optimizeHref = `${plannerHref}&optimizeAround=1`;

  const today = new Date().toISOString().slice(0, 10);
  const ongoing = occurrence.start <= today && occurrence.end >= today;
  const occurrenceDays =
    Math.round(
      (Date.parse(occurrence.end) - Date.parse(occurrence.start)) / 86_400_000,
    ) + 1;

  return (
    <div className="space-y-8">
      <Link
        href={localizedPath("/events", locale)}
        className="text-muted hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
      >
        <ArrowLeft className="size-4" />
        {d.backToList}
      </Link>

      {/* Hero. */}
      <header className="rounded-card bg-surface-muted relative overflow-hidden">
        <div className="relative aspect-[4/3] sm:aspect-[21/9] sm:min-h-[240px]">
          {cover ? (
            <ResponsiveRemoteImage
              url={cover.url}
              largeUrl={cover.largeUrl}
              alt={event.title[locale]}
              priority
              className="object-cover"
            />
          ) : (
            <div
              className="text-foreground/30 absolute inset-0 grid place-items-center"
              aria-hidden
            >
              <CalendarRange className="size-20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${onImageBadge(categoryColor[event.category])}`}
              >
                {ev.categories[event.category]}
              </span>
              {ongoing && (
                <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white">
                  {d.ongoing}
                </span>
              )}
              {typeof event.popularityScore === "number" && (
                <span className="bg-background/90 text-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur">
                  <Flame className="text-accent size-3" />
                  {event.popularityScore}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
              {event.title[locale]}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-start gap-x-3 gap-y-1 text-sm text-white/85">
              <span className="flex min-w-0 items-start gap-1">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                {city ? city.name[locale] : event.citySlug}
                {event.venue ? ` · ${event.venue[locale]}` : ""}
              </span>
              <span className="flex items-start gap-1">
                <CalendarRange className="mt-0.5 size-4 shrink-0" />
                {formatRange(occurrence.start, occurrence.end, locale)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Badges. */}
      <div className="flex flex-wrap gap-2">
        {event.isVerified && (
          <span className="bg-jade/15 text-jade inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium">
            <BadgeCheck className="size-3.5" />
            {ev.badges.verified}
          </span>
        )}
        {event.source === "community" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-700 dark:text-sky-400">
            <UsersRound className="size-3.5" />
            {ev.badges.community}
          </span>
        )}
        <span className="bg-accent/10 text-accent inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium">
          <Route className="size-3.5" />
          {ev.travelImpact[event.travelImpact]}
        </span>
      </div>

      {/* Faits cles. */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Fact
          icon={CalendarRange}
          label={d.datesLabel}
          value={formatRange(occurrence.start, occurrence.end, locale)}
        />
        <Fact
          icon={Users}
          label={d.crowdLabel}
          value={`${ev.crowdLabels[event.crowd]} ${crowdDots[event.crowd]}`}
        />
        <Fact
          icon={Sparkles}
          label={d.categoryLabel}
          value={ev.categories[event.category]}
        />
        {event.recommendedStayExtensionDays > 0 ? (
          <Fact
            icon={Compass}
            label={d.stayExtension}
            value={
              event.recommendedStayExtensionDays === 1
                ? d.stayExtensionOne
                : d.stayExtensionValue.replace(
                    "{n}",
                    String(event.recommendedStayExtensionDays),
                  )
            }
          />
        ) : (
          <Fact
            icon={Compass}
            label={d.durationLabel}
            value={
              occurrenceDays === 1
                ? d.durationOne
                : d.durationMany.replace("{n}", String(occurrenceDays))
            }
          />
        )}
      </section>

      {/* A propos. */}
      <section className="space-y-3">
        <h2 className="text-foreground text-lg font-semibold">{d.about}</h2>
        <p className="text-foreground text-lg text-pretty">
          {event.summary[locale]}
        </p>
        {event.longDescription && (
          <p className="text-muted leading-relaxed text-pretty">
            {event.longDescription[locale]}
          </p>
        )}
      </section>

      {/* Temps forts. */}
      {event.highlights && event.highlights.length > 0 && (
        <section className="rounded-card border-border bg-surface border p-5">
          <h2 className="text-foreground flex items-center gap-2 text-lg font-semibold">
            <Sparkles className="text-accent size-5" />
            {d.highlights}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {event.highlights.map((h, i) => (
              <li
                key={i}
                className="bg-background text-foreground flex gap-2 rounded-lg p-3 text-sm"
              >
                <Sparkles className="text-accent mt-0.5 size-4 shrink-0" />
                {h[locale]}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pratique + localisation. */}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          {/* Toutes les dates. */}
          <div className="rounded-card border-border bg-surface border p-4">
            <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
              <CalendarRange className="text-accent size-4" />
              {d.allDates}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {event.occurrences.map((o) => {
                const isOngoing = o.start <= today && o.end >= today;
                const isPast = o.end < today;
                return (
                  <li
                    key={`${o.start}-${o.end}`}
                    className={`rounded-full border px-2.5 py-1 text-xs ${
                      isOngoing
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-800 dark:text-emerald-400"
                        : isPast
                          ? "border-border bg-surface-muted text-muted line-through"
                          : "border-border bg-background text-foreground"
                    }`}
                  >
                    {o.estimated && (
                      <span aria-hidden className="mr-1">
                        ≈
                      </span>
                    )}
                    {formatRange(o.start, o.end, locale)}
                  </li>
                );
              })}
            </ul>
            {event.occurrences.some((o) => o.estimated && o.end >= today) && (
              <p className="text-muted mt-2 text-xs">{d.estimatedNote}</p>
            )}
          </div>

          {/* Conseils pratiques. */}
          {event.practicalTips && event.practicalTips.length > 0 && (
            <div className="rounded-card border-accent/30 bg-accent/5 border p-4">
              <h3 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                <Lightbulb className="text-accent size-4" />
                {d.practicalTips}
              </h3>
              <ul className="mt-2 space-y-1.5">
                {event.practicalTips.map((tip, i) => (
                  <li key={i} className="text-muted text-sm">
                    {tip[locale]}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Barre laterale : localisation + actions. */}
        <aside className="rounded-card border-border bg-surface space-y-3 border p-4">
          <h2 className="text-muted text-sm font-semibold tracking-wide uppercase">
            {d.location}
          </h2>
          {event.venue && (
            <Practical icon={MapPin} label={d.venue}>
              {event.venue[locale]}
            </Practical>
          )}
          {event.address && (
            <Practical icon={MapPin} label={d.address}>
              {event.address[locale]}
            </Practical>
          )}
          {event.nearestMetro && (
            <Practical icon={TrainFront} label={d.metro}>
              {event.nearestMetro[locale]}
            </Practical>
          )}
          {event.priceInfo && (
            <Practical icon={Ticket} label={d.price}>
              {event.priceInfo[locale]}
            </Practical>
          )}
          {event.durationHint && (
            <Practical icon={Clock} label={d.duration}>
              {event.durationHint[locale]}
            </Practical>
          )}

          {/* Navigation multi-cartes : recherche par nom du lieu (venue),
              coordonnees precises si connues, sinon centre ville. */}
          <div className="border-border border-t pt-3">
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

          {/* Liens externes. */}
          {event.externalLinks && event.externalLinks.length > 0 && (
            <div className="border-border border-t pt-2.5">
              <div className="text-muted text-xs font-medium tracking-wide uppercase">
                {d.links}
              </div>
              <ul className="mt-1 space-y-1">
                {event.externalLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent inline-flex items-center gap-1 text-sm hover:underline"
                    >
                      <ExternalLink className="size-3.5" />
                      {link.kind}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions. */}
          <div className="border-border space-y-2 border-t pt-3">
            <Link
              href={plannerHref}
              className="bg-accent text-accent-foreground hover:bg-accent/90 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors"
            >
              <Sparkles className="size-4" />
              {d.addToTrip}
            </Link>
            <Link
              href={optimizeHref}
              className="border-border bg-surface text-foreground hover:border-accent/40 flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors"
            >
              <Route className="size-4" />
              {d.optimizeAround}
            </Link>
            <div className="flex justify-center pt-1">
              <EventShareButton
                title={event.title[locale]}
                label={d.share}
                copiedLabel={d.shareCopied}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Galerie. */}
      {gallery.length > 0 && (
        <section>
          <h2 className="text-foreground text-lg font-semibold">
            {dict.activities.detail.gallery}
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {gallery.map((img, i) => (
              <div
                key={i}
                className="rounded-card bg-surface-muted relative aspect-[4/3] overflow-hidden"
              >
                <RemoteImage
                  src={img.url}
                  alt={`${event.title[locale]} ${i + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Evenements similaires. */}
      {similar.length > 0 && (
        <section>
          <h2 className="text-foreground text-lg font-semibold">{d.similar}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((entry) => (
              <Link
                key={entry.event.slug}
                href={localizedPath(`/events/${entry.event.slug}`, locale)}
                className="group rounded-card border-border bg-surface hover:border-accent/40 overflow-hidden border transition-colors"
              >
                <div className="bg-surface-muted relative aspect-[16/9]">
                  {entry.image ? (
                    <RemoteImage
                      src={entry.image.url}
                      alt={entry.event.title[locale]}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      loading="lazy"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className="text-foreground/25 grid h-full place-items-center"
                      aria-hidden
                    >
                      <CalendarRange className="size-9" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="text-muted text-xs">
                    {entry.city
                      ? entry.city.name[locale]
                      : entry.event.citySlug}
                  </div>
                  <h3 className="text-foreground group-hover:text-accent mt-0.5 text-sm font-semibold transition-colors">
                    {entry.event.title[locale]}
                  </h3>
                  <div className="text-muted mt-1 text-xs">
                    {formatRange(
                      entry.occurrence.start,
                      entry.occurrence.end,
                      locale,
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// Carte "fait cle" du bandeau.
function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-card border-border bg-surface border p-3">
      <div className="text-muted flex items-center gap-1.5 text-xs tracking-wide uppercase">
        <Icon className="size-3.5" />
        {label}
      </div>
      <div className="text-foreground mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}

// Ligne d'info de la barre laterale.
function Practical({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Clock;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-border border-t pt-2.5 first-of-type:border-t-0 first-of-type:pt-0">
      <div className="text-muted flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p className="text-foreground mt-0.5 text-sm">{children}</p>
    </div>
  );
}
