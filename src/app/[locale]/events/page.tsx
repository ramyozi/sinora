import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, type City } from "@/data/cities";
import { defaultPopularity, events, type EventOccurrence } from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { getWikiLeadImage } from "@/lib/api/providers/wiki-image";
import { Container } from "@/components/ui/container";
import { EventsExplorer } from "@/components/events/events-explorer";
import {
  pickTrending,
  TrendingEvents,
} from "@/components/events/trending-events";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: dict.events.meta.title,
    description: dict.events.meta.description,
    alternates: { canonical: `/${locale}/events` },
  });
}

interface DisplayEntry {
  event: (typeof events)[number];
  occurrence: EventOccurrence;
}

function nextOccurrenceAfter(
  occurrences: EventOccurrence[],
  reference: Date,
): EventOccurrence | undefined {
  const refKey = dateKey(reference);
  // Occurrence en cours d'abord, sinon la prochaine future.
  const ongoing = occurrences.find((o) => o.start <= refKey && o.end >= refKey);
  if (ongoing) return ongoing;
  const upcoming = occurrences
    .filter((o) => o.start > refKey)
    .sort((a, b) => a.start.localeCompare(b.start));
  return upcoming[0];
}

function dateKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default async function EventsPage({
  params,
  searchParams,
}: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const sp = await searchParams;
  // Filtre URL-driven `?city=slug` : detection cote serveur pour ajuster le
  // titre SEO et le hero "Evenements a {ville}".
  // Titre "Evenements a X" seulement quand une seule ville est filtree.
  const cityParam = typeof sp.city === "string" ? sp.city.split(",") : [];
  const citySlug =
    cityParam.length === 1 && typeof sp.radius !== "string"
      ? cityParam[0]
      : null;

  // Selectionner la prochaine occurrence pertinente par evenement.
  const today = new Date();
  const entries: DisplayEntry[] = [];
  for (const event of events) {
    const occ = nextOccurrenceAfter(event.occurrences, today);
    if (occ) entries.push({ event, occurrence: occ });
  }
  entries.sort((a, b) => a.occurrence.start.localeCompare(b.occurrence.start));

  const allCities = getAllCities();
  const cityBySlug: Record<string, City> = Object.fromEntries(
    allCities.map((c) => [c.slug, c]),
  );

  // Pre-fetch images en parallel. Fallback : si l'event n'a pas de wikiTitle,
  // on retombe sur l'image de la ville hote pour garantir un visuel.
  const images = await Promise.all(
    entries.map(async ({ event }) => {
      if (event.wikiTitle) {
        const direct = await getWikiLeadImage(event.wikiTitle);
        if (direct) return direct;
      }
      const host = cityBySlug[event.citySlug];
      if (host?.wikiTitle) {
        return getWikiLeadImage(host.wikiTitle);
      }
      return null;
    }),
  );
  const imageBySlug: Record<string, WikiLeadImage | null> = Object.fromEntries(
    entries.map(({ event }, i) => [event.slug, images[i] ?? null]),
  );

  return (
    <Container className="py-6 sm:py-16">
      <header className="max-w-2xl">
        <span className="border-border bg-surface text-muted inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          {entries.length} {dict.events.countLabel}
        </span>
        <h1 className="text-foreground mt-3 text-3xl font-semibold tracking-tight text-balance sm:mt-4 sm:text-5xl">
          {citySlug
            ? dict.events.inCityTitle.replace(
                "{city}",
                allCities.find((c) => c.slug === citySlug)?.name[locale] ?? "",
              )
            : dict.events.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">{dict.events.subtitle}</p>
      </header>

      <div className="mt-6 space-y-8 sm:mt-10 sm:space-y-12">
        {/* Le bandeau national n'a pas sa place sous « Événements à Chengdu ». */}
        {cityParam.length === 0 && (
          <TrendingEvents
            entries={pickTrending(entries, 30, 6)}
            cityBySlug={cityBySlug}
            imageBySlug={imageBySlug}
            locale={locale}
            dict={dict}
          />
        )}
        <EventsExplorer
          events={entries.map(({ event }) => ({
            ...event,
            popularityScore: event.popularityScore ?? defaultPopularity(event),
          }))}
          serverToday={dateKey(today)}
          cityBySlug={cityBySlug}
          imageBySlug={imageBySlug}
          locale={locale}
          dict={dict}
        />
      </div>
    </Container>
  );
}
