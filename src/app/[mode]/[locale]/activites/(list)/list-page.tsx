import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities } from "@/data/cities";
import {
  computeEditorialScore,
  getAllActivities,
  sortByEditorialScore,
} from "@/data/activities";
import type { Activity } from "@/data/activities/types";
import {
  applyFilters,
  sortActivities,
  type ActivitySort,
} from "@/data/activities/filters";
import {
  filtersFromParams,
  getterFromSearchParams,
} from "@/data/activities/url-state";
import { clampPage, pageSlice } from "@/lib/pagination";
import { getWikiLeadImage, imageFromUrl } from "@/lib/api/providers/wiki-image";
import { Container } from "@/components/ui/container";
import {
  ActivitiesExplorer,
  type ActivityEntry,
} from "@/components/activities/activities-explorer";
import { V2ActivitiesList } from "@/components/v2/activities/activities-list";
import { getListView } from "@/lib/list-view/views.server";
import type { ListView } from "@/lib/list-view/views";

/** Lieux au plus sur la carte d'une recherche. */
const MAP_LIMIT = 400;
import { uiOf } from "@/lib/render-mode";
import { fmt } from "@/lib/format";
import { ownPhotosFirst } from "@/data/activities/illustrations";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: dict.activities.meta.title,
    description: dict.activities.meta.description,
    alternates: { canonical: `/${locale}/activites` },
  });
}

const PAGE_SIZE = 24;
const ACTIVITY_SORTS: ActivitySort[] = [
  "editorial",
  "rating",
  "duration",
  "budget",
];

// Page exploration des activites : hero + explorateur filtrable. Les filtres
// sont lus dans l'URL ; la page filtre et pagine, l'explorateur affiche.
/**
 * Rendu de la liste. `fixedView` sert à la version fixe (sans filtre ni
 * cookie), gardée en cache : voir fixe/activites.
 */
export async function renderActivitiesList(
  params: Promise<{ mode: string; locale: string }>,
  sp: Record<string, string | string[] | undefined>,
  fixedView?: ListView,
) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  // Filtre URL-driven `?city=slug` : detection cote serveur pour ajuster le
  // titre SEO et le hero "Activites a {ville}".
  const citySlug = typeof sp.city === "string" ? sp.city : null;

  // Filtrage, tri et pagination côté serveur : plus de 2 000 activités, le
  // navigateur ne reçoit que les 24 de la page affichée (et leurs images).
  const all = getAllActivities();
  const ranked = sortByEditorialScore(all);
  const filters = filtersFromParams(getterFromSearchParams(sp));
  const sortParam = typeof sp.sort === "string" ? sp.sort : null;
  const sort: ActivitySort = ACTIVITY_SORTS.includes(sortParam as ActivitySort)
    ? (sortParam as ActivitySort)
    : "editorial";
  const filtered = applyFilters(ranked, filters);
  // Les lieux photographiés passent devant ceux qui n'ont qu'une illustration.
  const results =
    sort === "editorial"
      ? ownPhotosFirst(filtered)
      : sortActivities(filtered, sort);
  const totalPages = Math.ceil(results.length / PAGE_SIZE);
  const page = clampPage(
    typeof sp.page === "string" ? sp.page : null,
    totalPages,
  );
  const visible = pageSlice(results, page, PAGE_SIZE);

  // Images de couverture de la page seulement :
  // - tier generated : URL deja resolue par le pipeline (coverImageUrl)
  // - tier curated : image en tete d'article Wikipedia, fetchee ici
  // L'echec retombe silencieusement sur le degrade de categorie de la carte.
  const images = await Promise.all(
    visible.map(async (activity) => {
      if (activity.coverImageUrl) {
        return imageFromUrl(
          activity.coverImageUrl,
          activity.coverImageAttribution ?? "",
        );
      }
      if (activity.coverWikiTitle) {
        return getWikiLeadImage(activity.coverWikiTitle);
      }
      return null;
    }),
  );

  // Les cartes n'ont pas besoin de la description longue.
  const entries: ActivityEntry[] = visible.map((activity, i) => {
    const card: Activity = { ...activity };
    delete card.longDescription;
    return {
      activity: card,
      image: images[i] ?? null,
      score: computeEditorialScore(activity),
    };
  });

  // Villes representees dans le dataset, pour le filtre par ville.
  const allCities = getAllCities();
  const presentCitySlugs = new Set(all.map((a) => a.citySlug));
  const cities = allCities
    .filter((c) => presentCitySlugs.has(c.slug))
    .map((c) => ({ slug: c.slug, name: c.name[locale] }))
    .sort((x, y) => x.name.localeCompare(y.name, locale));

  // Titre dynamique quand un filtre ville est applique via l'URL.
  const cityName = citySlug
    ? (allCities.find((c) => c.slug === citySlug)?.name[locale] ?? null)
    : null;
  const heroTitle = cityName
    ? dict.activities.inCityTitle.replace("{city}", cityName)
    : dict.activities.title;

  if ((await uiOf(params)) === "v2") {
    const view = fixedView ?? (await getListView("activities", sp.view));
    // Vue carte : toute la recherche, plafonnée pour rester légère.
    const cityNames = new Map(allCities.map((c) => [c.slug, c.name[locale]]));
    const points =
      view === "map"
        ? results.slice(0, MAP_LIMIT).map((x) => ({
            slug: x.slug,
            title: x.title[locale],
            kind: dict.activities.categories[x.category],
            city: cityNames.get(x.citySlug) ?? "",
            lat: x.coordinates.lat,
            lng: x.coordinates.lng,
          }))
        : [];
    const counts = new Map<Activity["category"], number>();
    for (const a of citySlug
      ? all.filter((x) => x.citySlug === citySlug)
      : all) {
      counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
    }
    const params = Object.fromEntries(
      Object.entries(sp).filter(
        (e): e is [string, string] => typeof e[1] === "string",
      ),
    );
    return (
      <V2ActivitiesList
        locale={locale}
        dict={dict}
        title={
          cityName
            ? fmt(dict.beta.todo.inCity, { city: cityName })
            : dict.beta.todo.title
        }
        total={results.length}
        entries={entries}
        params={params}
        categories={[...counts.entries()]
          .sort((x, y) => y[1] - x[1])
          .filter(([c], i) => i < 10 || filters.categories.includes(c))
          .map(([category, count]) => ({ category, count }))}
        cities={cities}
        sorts={ACTIVITY_SORTS}
        page={page}
        totalPages={totalPages}
        pageSize={PAGE_SIZE}
        view={view}
        points={points}
      />
    );
  }

  return (
    <Container className="py-6 sm:py-14">
      <header className="max-w-2xl">
        <span className="border-border bg-surface text-muted inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
          {all.length} {dict.activities.countLabel}
        </span>
        <h1 className="text-foreground mt-3 text-3xl font-semibold tracking-tight text-balance sm:mt-4 sm:text-5xl">
          {heroTitle}
        </h1>
        <p className="text-muted mt-3 text-pretty">
          {dict.activities.subtitle}
        </p>
      </header>

      <div className="mt-8">
        <ActivitiesExplorer
          entries={entries}
          total={results.length}
          page={page}
          totalPages={totalPages}
          pageSize={PAGE_SIZE}
          cities={cities}
          locale={locale}
          dict={dict}
        />
      </div>
    </Container>
  );
}
