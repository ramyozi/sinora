import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, type City } from "@/data/cities";
import {
  defaultPopularity,
  getAllEvents,
  type EventOccurrence,
  type SinoraEvent,
} from "@/data/events";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { resolveEventImage } from "@/lib/event-image";
import { Container } from "@/components/ui/container";
import { V2EventsExplorer } from "@/components/v2/events/events-explorer";
import { getListView } from "@/lib/list-view/views.server";
import { uiOf } from "@/lib/render-mode";
import { fmt } from "@/lib/format";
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

// Ce que l'explorateur (composant client) reçoit d'un événement : les
// champs des filtres, de la recherche et des cartes. Le reste (description
// longue, conseils, liens, occurrences passées, résumé dans les autres
// langues) resterait dans le HTML sans servir.
function explorerEvent(
  event: SinoraEvent,
  locale: Locale,
  today: string,
): SinoraEvent {
  return {
    slug: event.slug,
    title: event.title,
    summary: { fr: "", en: "", zh: "", [locale]: event.summary[locale] },
    category: event.category,
    citySlug: event.citySlug,
    ...(event.venue && { venue: event.venue }),
    crowd: event.crowd,
    eventPriority: event.eventPriority,
    travelImpact: event.travelImpact,
    recommendedStayExtensionDays: event.recommendedStayExtensionDays,
    occurrences: event.occurrences.filter((o) => o.end >= today),
    popularityScore: event.popularityScore ?? defaultPopularity(event),
    ...(event.edition && { edition: event.edition }),
  };
}

interface DisplayEntry {
  event: SinoraEvent;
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
}: PageProps<"/[mode]/[locale]/events">) {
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
  for (const event of getAllEvents({ editions: true })) {
    const occ = nextOccurrenceAfter(event.occurrences, today);
    if (occ) entries.push({ event, occurrence: occ });
  }
  entries.sort((a, b) => a.occurrence.start.localeCompare(b.occurrence.start));
  // Les fêtes déclinées par ville ne comptent que pour les villes choisies.
  // Le compteur suit la ville choisie, sinon la vue nationale (sans elles).
  const shown = entries.filter(({ event }) =>
    cityParam.length > 0 ? cityParam.includes(event.citySlug) : !event.edition,
  );

  const allCities = getAllCities();
  const cityBySlug: Record<string, City> = Object.fromEntries(
    allCities.map((c) => [c.slug, c]),
  );

  // Photo choisie, sinon article Wikipédia, sinon ville hôte.
  const images = await Promise.all(
    entries.map(({ event }) =>
      resolveEventImage(event, cityBySlug[event.citySlug]?.wikiTitle),
    ),
  );
  const imageBySlug: Record<string, WikiLeadImage | null> = Object.fromEntries(
    entries.map(({ event }, i) => [event.slug, images[i] ?? null]),
  );

  if ((await uiOf(params)) === "v2") {
    const cityName = citySlug
      ? (allCities.find((c) => c.slug === citySlug)?.name[locale] ?? "")
      : "";
    return (
      <V2EventsExplorer
        initialView={await getListView("events", sp.view)}
        title={
          citySlug
            ? fmt(dict.beta.agenda.inCity, { city: cityName })
            : dict.events.title
        }
        events={entries.map(({ event }) =>
          explorerEvent(event, locale, dateKey(today)),
        )}
        serverToday={dateKey(today)}
        cityBySlug={Object.fromEntries(
          allCities.map((c) => [
            c.slug,
            {
              slug: c.slug,
              name: c.name,
              coordinates: c.coordinates,
              region: c.region,
            },
          ]),
        )}
        imageBySlug={Object.fromEntries(
          Object.entries(imageBySlug).map(([slug, img]) => [
            slug,
            img ? { url: img.url } : null,
          ]),
        )}
        locale={locale}
        dict={dict}
      />
    );
  }

  return (
    <Container className="py-6 sm:py-16">
      <header className="max-w-2xl">
        <span className="border-border bg-surface text-muted inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          {shown.length} {dict.events.countLabel}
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
            entries={pickTrending(
              entries.filter(({ event }) => !event.edition),
              30,
              6,
            )}
            cityBySlug={cityBySlug}
            imageBySlug={imageBySlug}
            locale={locale}
            dict={dict}
          />
        )}
        <EventsExplorer
          events={entries.map(({ event }) =>
            explorerEvent(event, locale, dateKey(today)),
          )}
          serverToday={dateKey(today)}
          cityBySlug={Object.fromEntries(
            allCities.map((c) => [
              c.slug,
              { slug: c.slug, name: c.name, coordinates: c.coordinates },
            ]),
          )}
          imageBySlug={Object.fromEntries(
            Object.entries(imageBySlug).map(([slug, img]) => [
              slug,
              img ? { url: img.url } : null,
            ]),
          )}
          locale={locale}
          dict={dict}
        />
      </div>
    </Container>
  );
}
