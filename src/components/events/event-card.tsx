import { RemoteImage } from "@/components/ui/remote-image";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  CalendarRange,
  MapPin,
  RefreshCw,
  Sparkles,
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

const crowdLabel: Record<EventCrowd, string> = {
  calme: "•",
  modere: "••",
  dense: "•••",
  extreme: "••••",
};

interface Props {
  event: SinoraEvent;
  /** Occurrence pertinente a afficher (la plus proche dans le futur). */
  occurrence: EventOccurrence;
  city: City | undefined;
  image: WikiLeadImage | null;
  locale: Locale;
  dict: Dictionary;
  /** Situation par rapport a aujourd'hui ("En cours", "Dans 3 jours"). */
  status?: { label: string; ongoing: boolean } | null;
}

function formatRange(start: string, end: string, locale: Locale): string {
  const tag = locale === "zh" ? "zh-CN" : locale === "en" ? "en-GB" : "fr-FR";
  const s = new Date(`${start}T00:00:00Z`).toLocaleDateString(tag, {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
  if (start === end) return s;
  const e = new Date(`${end}T00:00:00Z`).toLocaleDateString(tag, {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
  return `${s} - ${e}`;
}

// Carte evenement : photo Wikipedia, infos cles, deux CTAs vers le planner.
export function EventCard({
  event,
  occurrence,
  city,
  image,
  locale,
  dict,
  status,
}: Props) {
  const ev = dict.events;
  const params = new URLSearchParams({
    cities: event.citySlug,
    eventStart: occurrence.start,
    eventEnd: occurrence.end,
    eventSlug: event.slug,
  });
  const plannerHref = `${localizedPath("/route-planner", locale)}?${params.toString()}`;
  const optimizeHref = `${plannerHref}&optimizeAround=1`;
  const detailHref = localizedPath(`/events/${event.slug}`, locale);

  return (
    <article className="group rounded-card border-border bg-surface hover:border-accent/40 overflow-hidden border transition-colors">
      <Link
        href={detailHref}
        className="bg-surface-muted relative block aspect-[16/9]"
      >
        {image ? (
          <RemoteImage
            src={image.url}
            alt={event.title[locale]}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-3xl" aria-hidden>
            🎉
          </div>
        )}
        <span
          className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-medium ${categoryColor[event.category]}`}
        >
          {ev.categories[event.category]}
        </span>
        <span
          className="bg-background/85 text-muted absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur"
          title={ev.crowdLabels[event.crowd]}
        >
          <Users className="size-3" />
          {crowdLabel[event.crowd]}
        </span>
      </Link>

      <div className="p-5">
        <h3 className="text-foreground text-base font-semibold">
          <Link
            href={detailHref}
            className="hover:text-accent transition-colors"
          >
            {event.title[locale]}
          </Link>
        </h3>
        <div className="text-muted mt-1 flex flex-wrap items-center gap-3 text-xs">
          {status && (
            <span
              className={`rounded-full px-2 py-0.5 font-semibold ${
                status.ongoing
                  ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-400"
                  : "bg-accent/10 text-accent"
              }`}
            >
              {status.label}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <CalendarRange className="size-3.5" />
            {formatRange(occurrence.start, occurrence.end, locale)}
          </span>
          {city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {city.name[locale]}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {event.isVerified && (
            <span
              className="bg-jade/15 text-jade inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
              title={ev.badges.verifiedHint}
            >
              <BadgeCheck className="size-3" />
              {ev.badges.verified}
            </span>
          )}
          {occurrence.estimated && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-400"
              title={ev.badges.estimatedHint}
            >
              <CalendarClock className="size-3" />
              {ev.badges.estimated}
            </span>
          )}
          {event.source === "community" && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-400"
              title={ev.badges.communityHint}
            >
              <UsersRound className="size-3" />
              {ev.badges.community}
            </span>
          )}
          {event.lastUpdated && (
            <span
              className="bg-surface-muted text-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs"
              title={`${ev.badges.updatedHint} ${event.lastUpdated}`}
            >
              <RefreshCw className="size-3" />
              {ev.badges.updated}
            </span>
          )}
        </div>
        <p className="text-muted mt-3 line-clamp-3 text-sm">
          {event.summary[locale]}
        </p>
        {event.venue && (
          <p className="text-foreground/70 mt-2 text-xs">
            {event.venue[locale]}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href={plannerHref}
            className="bg-accent text-accent-foreground hover:bg-accent-hover inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
          >
            <Sparkles className="size-3.5" />
            {ev.addToTrip}
          </Link>
          <Link
            href={optimizeHref}
            className="border-border bg-surface text-foreground hover:border-accent/40 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
          >
            {ev.optimizeAround}
          </Link>
        </div>
      </div>
    </article>
  );
}
