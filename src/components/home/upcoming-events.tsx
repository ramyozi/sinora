import { Rail } from "@/components/ui/rail";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Highlight } from "@/lib/home-highlights";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { formatDateRange } from "@/lib/format";
import { Container } from "@/components/ui/container";
import { RemoteImage } from "@/components/ui/remote-image";

export interface UpcomingEntry extends Highlight {
  image: WikiLeadImage | null;
  cityName: string | null;
}

// Les prochains temps forts, en grandes cartes photo.
export function UpcomingEvents({
  locale,
  dict,
  entries,
}: {
  locale: Locale;
  dict: Dictionary;
  entries: UpcomingEntry[];
}) {
  if (entries.length === 0) return null;
  const t = dict.home.upcoming;
  return (
    <section className="pt-20 sm:pt-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.title}
            </h2>
            <p className="text-muted mt-2">{t.subtitle}</p>
          </div>
          <Link
            href={localizedPath("/events", locale)}
            className="text-accent inline-flex items-center gap-1 text-sm font-medium hover:underline"
          >
            {t.all}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <Rail as="ul" className="mt-8" cols="md:grid-cols-3">
          {entries.map(({ event, occurrence, image, cityName }) => (
            <li key={event.slug}>
              <Link
                href={localizedPath(`/events/${event.slug}`, locale)}
                className="group rounded-card border-border bg-surface hover:border-accent/40 flex h-full flex-col overflow-hidden border transition-colors"
              >
                <div className="bg-surface-muted relative aspect-[16/10] overflow-hidden">
                  {image && (
                    <RemoteImage
                      src={image.url}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <span className="bg-background/90 text-foreground absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur">
                    <CalendarDays className="size-3.5" aria-hidden />
                    {formatDateRange(occurrence.start, occurrence.end, locale)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-foreground group-hover:text-accent text-lg leading-snug font-semibold transition-colors">
                    {event.title[locale]}
                  </h3>
                  <p className="text-muted mt-2 line-clamp-2 text-sm">
                    {event.summary[locale]}
                  </p>
                  {cityName && (
                    <span className="text-muted mt-auto inline-flex items-center gap-1.5 pt-4 text-xs">
                      <MapPin className="size-3.5" aria-hidden />
                      {cityName}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </Rail>
      </Container>
    </section>
  );
}
