import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import {
  BUDGETS,
  REGIONS,
  SEASONS,
  TAGS,
  type BudgetTier,
  type CityFilter,
  type CityRegion,
  type CityTag,
  type Season,
  filterCities,
  getAllCities,
  sortCitiesByName,
} from "@/data/cities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { getWikiLeadImage } from "@/lib/api/providers/wiki-image";
import { Container } from "@/components/ui/container";
import { DestinationsExplorer } from "@/components/destinations/destinations-explorer";
import { FilterBar } from "@/components/destinations/filter-bar";
import { CitiesExplorer } from "@/components/v2/cities/cities-explorer";
import { getListView } from "@/lib/list-view/views.server";
import type { ListView } from "@/lib/list-view/views";
import { getAllActivities } from "@/data/activities";
import { uiOf } from "@/lib/render-mode";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: dict.destinations.meta.title,
    description: dict.destinations.meta.description,
    alternates: { canonical: `/${locale}/destinations` },
  });
}

// Valide une valeur d'URL contre la liste autorisée, sinon renvoie undefined.
function pickValid<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return typeof value === "string" &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

/**
 * Rendu de la liste. `fixedView` sert à la version fixe (sans filtre ni
 * cookie), gardée en cache : voir fixe/destinations.
 */
export async function renderDestinationsList(
  params: Promise<{ mode: string; locale: string }>,
  sp: Record<string, string | string[] | undefined>,
  fixedView?: ListView,
) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = await getDictionary(locale);

  if ((await uiOf(params)) === "v2") {
    const all = sortCitiesByName(getAllCities(), locale);
    const images = await Promise.all(
      all.map((city) => getWikiLeadImage(city.wikiTitle)),
    );
    const places: Record<string, number> = {};
    for (const a of getAllActivities()) {
      places[a.citySlug] = (places[a.citySlug] ?? 0) + 1;
    }
    return (
      <CitiesExplorer
        locale={locale}
        dict={dict}
        cities={all}
        places={places}
        images={Object.fromEntries(
          all.map((c, i) => [c.slug, images[i] ?? null]),
        )}
        initialQuery={typeof sp.q === "string" ? sp.q : ""}
        initialRegion={pickValid<CityRegion>(sp.region, REGIONS) ?? null}
        initialView={fixedView ?? (await getListView("cities", sp.view))}
      />
    );
  }

  const criteria: CityFilter = {
    region: pickValid<CityRegion>(sp.region, REGIONS),
    season: pickValid<Season>(sp.season, SEASONS),
    budget: pickValid<BudgetTier>(sp.budget, BUDGETS),
    tag: pickValid<CityTag>(sp.tag, TAGS),
  };
  const cities = sortCitiesByName(
    filterCities(getAllCities(), criteria),
    locale,
  );

  // Pre-fetch lead images en parallele : cache 1 semaine cote provider.
  const leadImages = await Promise.all(
    cities.map((city) => getWikiLeadImage(city.wikiTitle)),
  );
  const imageBySlug: Record<string, WikiLeadImage | null> = Object.fromEntries(
    cities.map((c, i) => [c.slug, leadImages[i] ?? null]),
  );

  return (
    <Container className="py-6 sm:py-20">
      <header className="max-w-2xl">
        <span className="border-border bg-surface text-muted inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          {cities.length} {dict.destinations.cities}
        </span>
        <h1 className="text-foreground mt-3 text-3xl font-semibold tracking-tight text-balance sm:mt-4 sm:text-5xl">
          {dict.destinations.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">
          {dict.destinations.subtitle}
        </p>
      </header>

      <div className="mt-10">
        <FilterBar dict={dict} />
      </div>

      {cities.length > 0 ? (
        <div className="mt-10">
          <DestinationsExplorer
            cities={cities}
            locale={locale}
            dict={dict}
            imageBySlug={imageBySlug}
          />
        </div>
      ) : (
        <p className="rounded-card border-border bg-surface text-muted mt-10 border p-10 text-center">
          {dict.destinations.filters.noResults}
        </p>
      )}
    </Container>
  );
}
