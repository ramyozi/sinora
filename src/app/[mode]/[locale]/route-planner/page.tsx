import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, sortCitiesByName, type CityTag } from "@/data/cities";
import { routeTemplates } from "@/data/routes/templates";
import { styleConfig, type RouteStyle } from "@/data/routes/style";
import type { DietRestriction, TravelProfile } from "@/data/routes/preferences";
import { Container } from "@/components/ui/container";
import { RouteBuilder } from "@/components/route-planner/route-builder";
import Link from "next/link";
import { MapPinned, Route } from "lucide-react";
import { localizedPath } from "@/lib/navigation";
import { getTripCatalog } from "@/lib/trip-catalog";
import { NewTripForm } from "@/components/trip/new-trip-form";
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
    title: dict.routePlanner.meta.title,
    description: dict.routePlanner.meta.description,
    alternates: { canonical: `/${locale}/route-planner` },
  });
}

// Détermine l'état initial du planner depuis les paramètres d'URL :
//   ?cities=slug1,slug2[,...]
//   ?template=slug
// Le param `cities` prime sur `template` s'il est présent.
function parseInitialState(
  citiesParam: string | undefined,
  templateParam: string | undefined,
  validSlugs: Set<string>,
): { cities: string[]; style: RouteStyle | undefined } {
  if (citiesParam) {
    const requested = citiesParam
      .split(",")
      .map((s) => s.trim())
      .filter((s) => validSlugs.has(s));
    return { cities: requested, style: undefined };
  }
  if (templateParam) {
    const tpl = routeTemplates.find((t) => t.slug === templateParam);
    if (tpl) {
      return {
        cities: tpl.cities.filter((s) => validSlugs.has(s)),
        style: tpl.style,
      };
    }
  }
  return { cities: [], style: undefined };
}

export default async function RoutePlannerPage({
  params,
  searchParams,
}: PageProps<"/[mode]/[locale]/route-planner">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const dict = await getDictionary(locale);
  const cities = sortCitiesByName(getAllCities(), locale);

  const citiesParam = typeof sp.cities === "string" ? sp.cities : undefined;
  const templateParam =
    typeof sp.template === "string" ? sp.template : undefined;
  const validSlugs = new Set(cities.map((c) => c.slug));
  const initial = parseInitialState(citiesParam, templateParam, validSlugs);
  // Deux modes : itineraire multi-villes (defaut) ou ville de base + rayon.
  const mode = sp.mode === "base" ? "base" : "route";

  // Pre-fill via deep link depuis la page /events.
  const eventStart =
    typeof sp.eventStart === "string" ? sp.eventStart : undefined;
  const eventEnd = typeof sp.eventEnd === "string" ? sp.eventEnd : undefined;
  const eventSlug = typeof sp.eventSlug === "string" ? sp.eventSlug : undefined;
  const optimizeAround = sp.optimizeAround === "1";
  const initialDates =
    eventStart && eventEnd ? { start: eventStart, end: eventEnd } : undefined;

  // Params additionnels utilises pour la reprise d'un trip sauvegarde dans
  // le journal. Chaque valeur est validee contre l'enum / liste pour eviter
  // qu'un lien malveillant n'injecte un style ou un profil inattendu.
  const styleParam = typeof sp.style === "string" ? sp.style : undefined;
  const validStyles = Object.keys(styleConfig) as RouteStyle[];
  const initialStyle =
    initial.style ??
    (styleParam && validStyles.includes(styleParam as RouteStyle)
      ? (styleParam as RouteStyle)
      : undefined);

  const originSlug =
    typeof sp.origin === "string" && validSlugs.has(sp.origin)
      ? sp.origin
      : undefined;
  const destinationSlug =
    typeof sp.destination === "string" && validSlugs.has(sp.destination)
      ? sp.destination
      : undefined;

  const validProfiles: TravelProfile[] = ["solo", "couple", "family", "group"];
  const profileParam =
    typeof sp.profile === "string" &&
    validProfiles.includes(sp.profile as TravelProfile)
      ? (sp.profile as TravelProfile)
      : undefined;

  const validDiets: DietRestriction[] = ["halal"];
  const dietParam =
    typeof sp.diet === "string"
      ? (sp.diet
          .split(",")
          .map((s) => s.trim())
          .filter((s): s is DietRestriction =>
            validDiets.includes(s as DietRestriction),
          ) as DietRestriction[])
      : undefined;

  const interestsParam =
    typeof sp.interests === "string"
      ? (sp.interests
          .split(",")
          .map((s) => s.trim() as CityTag)
          .filter(Boolean) as CityTag[])
      : undefined;

  const tripId = typeof sp.tripId === "string" ? sp.tripId : undefined;

  const pm = dict.routePlanner.plannerModes;
  const modeHref = (m: "route" | "base") =>
    m === "base"
      ? `${localizedPath("/route-planner", locale)}?mode=base`
      : localizedPath("/route-planner", locale);
  const baseCatalog = getTripCatalog(locale);
  const baseParam = typeof sp.base === "string" ? sp.base : undefined;
  const ui = await uiOf(params);
  const radiusParam =
    typeof sp.radius === "string" ? Number(sp.radius) : undefined;

  return (
    <Container className="py-6 sm:py-8">
      {ui === "v2" ? (
        <header className="s-card s-gnavy border-0 p-5 lg:p-8">
          <h1 className="s-h1">
            {mode === "base"
              ? dict.journal.newTrip.title
              : dict.routePlanner.title}
          </h1>
          <p className="s-sm mt-1.5 max-w-2xl text-[#b9c6da]">
            {mode === "base"
              ? dict.journal.newTrip.subtitle
              : dict.routePlanner.subtitle}
          </p>
          <nav
            aria-label={dict.routePlanner.title}
            className="s-seg mt-4 max-w-md"
          >
            {(["route", "base"] as const).map((m) => (
              <Link
                key={m}
                href={modeHref(m)}
                aria-current={mode === m ? "page" : undefined}
                title={m === "route" ? pm.routeHint : pm.baseHint}
              >
                {m === "route" ? pm.route : pm.base}
              </Link>
            ))}
          </nav>
        </header>
      ) : (
        <>
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                {mode === "base"
                  ? dict.journal.newTrip.title
                  : dict.routePlanner.title}
              </h1>
              <p className="text-muted mt-1 text-sm">
                {mode === "base"
                  ? dict.journal.newTrip.subtitle
                  : dict.routePlanner.subtitle}
              </p>
            </div>
          </header>

          <nav
            aria-label={dict.routePlanner.title}
            className="mt-5 grid gap-2 sm:grid-cols-2"
          >
            {(["route", "base"] as const).map((m) => {
              const active = mode === m;
              const Icon = m === "route" ? Route : MapPinned;
              return (
                <Link
                  key={m}
                  href={modeHref(m)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-card flex items-center gap-3 border p-3 transition-colors ${
                    active
                      ? "border-accent bg-accent/5"
                      : "border-border bg-surface hover:border-accent/40"
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                      active
                        ? "bg-accent text-accent-foreground"
                        : "bg-surface-muted text-muted"
                    }`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span>
                    <span className="text-foreground block text-sm font-semibold">
                      {m === "route" ? pm.route : pm.base}
                    </span>
                    <span className="text-muted block text-xs">
                      {m === "route" ? pm.routeHint : pm.baseHint}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </>
      )}

      {mode === "base" ? (
        <div className="rounded-card border-border bg-surface mt-5 border p-5 sm:p-6">
          <NewTripForm
            cities={baseCatalog.cities}
            events={baseCatalog.events}
            locale={locale}
            dict={dict}
            initialBase={baseParam}
            initialRadius={radiusParam}
          />
        </div>
      ) : (
        <div className="mt-5">
          <RouteBuilder
            cities={cities}
            locale={locale}
            dict={dict}
            initialCities={initial.cities}
            initialStyle={initialStyle}
            initialOriginSlug={originSlug}
            initialDestinationSlug={destinationSlug}
            initialProfile={profileParam}
            initialDiet={dietParam}
            initialInterests={interestsParam}
            initialDates={initialDates}
            initialEventSlug={eventSlug}
            initialOptimizeAround={optimizeAround}
            initialTripId={tripId}
          />
        </div>
      )}
    </Container>
  );
}
