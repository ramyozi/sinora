import { RemoteImage } from "@/components/ui/remote-image";
import { onImageBadge } from "@/lib/badge";
import Link from "next/link";
import {
  CalendarClock,
  CalendarRange,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";

/** Ce qu'une carte d'événement lit d'une ville. */
export type EventCity = Pick<City, "slug" | "name" | "coordinates">;
import type {
  EventCategory,
  EventCrowd,
  EventOccurrence,
  SinoraEvent,
} from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { formatDateRange } from "@/lib/format";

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
  city: EventCity | undefined;
  image: Pick<WikiLeadImage, "url"> | null;
  locale: Locale;
  dict: Dictionary;
  /** Situation par rapport a aujourd'hui ("En cours", "Dans 3 jours"). */
  status?: { label: string; ongoing: boolean } | null;
  /**
   * "auto" : carte horizontale compacte sur mobile (vignette a gauche),
   * verticale a partir de la tablette. "stacked" : toujours verticale
   * (carrousels).
   */
  layout?: "auto" | "stacked";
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
  layout = "auto",
}: Props) {
  // Classes appliquees seulement en mise en page compacte (mobile).
  const m = (compact: string, full = "") =>
    layout === "auto" ? `${compact} ${full}` : full.replace(/sm:/g, "");
  const ev = dict.events;
  const params = new URLSearchParams({
    cities: event.citySlug,
    eventStart: occurrence.start,
    eventEnd: occurrence.end,
    eventSlug: event.slug,
  });
  const plannerHref = `${localizedPath("/route-planner", locale)}?${params.toString()}`;
  const detailHref = localizedPath(`/events/${event.slug}`, locale);

  return (
    <article
      className={`group rounded-card border-border bg-surface hover:border-accent/40 relative flex overflow-hidden border transition-colors ${m("flex-row", "sm:flex-col")}`}
    >
      <div
        className={`bg-surface-muted relative ${m("min-h-28 w-28 shrink-0 self-stretch", "sm:aspect-[16/9] sm:w-auto sm:self-auto")}`}
      >
        {image ? (
          <RemoteImage
            src={image.url}
            alt={event.title[locale]}
            fill
            sizes={
              layout === "auto"
                ? "(max-width: 640px) 112px, (max-width: 1024px) 50vw, 33vw"
                : "(max-width: 640px) 80vw, 33vw"
            }
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-3xl" aria-hidden>
            🎉
          </div>
        )}
        <span
          className={`absolute rounded-full font-medium ${m("top-2 left-2 px-2 py-0.5 text-[10px]", "sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-xs")} ${onImageBadge(categoryColor[event.category])}`}
        >
          {ev.categories[event.category]}
        </span>
        <span
          className={`bg-background/85 text-muted absolute top-3 right-3 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur ${m("hidden", "sm:inline-flex")}`}
          title={ev.crowdLabels[event.crowd]}
        >
          <Users className="size-3" />
          {crowdLabel[event.crowd]}
        </span>
      </div>

      <div className={`flex min-w-0 flex-1 flex-col ${m("p-3", "sm:p-5")}`}>
        <h3
          className={`text-foreground font-semibold ${m("line-clamp-2 text-sm", "sm:text-base")}`}
        >
          <Link
            href={detailHref}
            className="group-hover:text-accent transition-colors after:absolute after:inset-0 after:content-['']"
          >
            {event.title[locale]}
          </Link>
        </h3>
        <div
          className={`text-muted mt-1 flex flex-wrap items-center text-xs ${m("gap-x-2 gap-y-1", "sm:gap-3")}`}
        >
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
            {formatDateRange(occurrence.start, occurrence.end, locale)}
          </span>
          {city && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" />
              {city.name[locale]}
            </span>
          )}
        </div>

        {occurrence.estimated && (
          <span
            className={`inline-flex items-center gap-1 self-start rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-400 ${m("mt-2", "sm:mt-3")}`}
            title={ev.badges.estimatedHint}
          >
            <CalendarClock className="size-3" />
            {ev.badges.estimated}
          </span>
        )}
        <p
          className={`text-muted mt-3 text-sm ${m("hidden", "sm:line-clamp-2")}`}
        >
          {event.summary[locale]}
        </p>
        {event.venue && (
          <p
            className={`text-foreground/70 mt-2 text-xs ${m("hidden", "sm:block")}`}
          >
            {event.venue[locale]}
          </p>
        )}

        <Link
          href={plannerHref}
          className={`text-accent relative z-10 inline-flex items-center gap-1.5 font-medium hover:underline ${m("mt-2 text-xs", "sm:mt-4 sm:text-sm")}`}
        >
          <Sparkles className="size-4" />
          {ev.addToTrip}
        </Link>
      </div>
    </article>
  );
}
