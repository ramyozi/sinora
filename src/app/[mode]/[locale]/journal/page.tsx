import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities, sortCitiesByName } from "@/data/cities";
import { Container } from "@/components/ui/container";
import { JournalOverview } from "@/components/journal/journal-overview";
import { getTripCatalog } from "@/lib/trip-catalog";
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
    title: dict.journal.meta.title,
    description: dict.journal.meta.description,
    alternates: { canonical: `/${locale}/journal` },
  });
}

// Carnet de voyage local-first : page-hub qui agrege les entites du carnet
// (voyages, notes, favoris, souvenirs). En PR1 on rend la coquille + la
// section notes pour valider la persistence ; les autres sections seront
// branchees dans les PRs suivantes.
export default async function JournalPage({
  params,
}: PageProps<"/[mode]/[locale]/journal">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  // Le store des trips est cote client, mais on a besoin du dataset villes
  // ici pour traduire les slugs en noms localises dans la liste des trips
  // sauvegardes. C'est ce que le composant JournalOverview re-passe ensuite
  // a JournalTripsList.
  const cities = sortCitiesByName(getAllCities(), locale);
  // Referentiel du formulaire "Nouveau voyage" (sans les activites).
  const catalog = getTripCatalog(locale);

  return (
    <Container className="py-6 sm:py-10">
      <JournalOverview
        locale={locale}
        dict={dict}
        cities={cities}
        catalog={{ cities: catalog.cities, events: catalog.events }}
        v2={(await uiOf(params)) === "v2"}
      />
    </Container>
  );
}
