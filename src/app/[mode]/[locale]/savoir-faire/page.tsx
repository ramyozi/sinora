import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { withSocial } from "@/lib/page-metadata";
import { localizedPath } from "@/lib/navigation";
import { uiOf } from "@/lib/render-mode";
import { formatSeason } from "@/lib/savoir-faire";
import { savoirFaireCover } from "@/lib/savoir-faire.server";
import { getCityBySlug } from "@/data/cities";
import { getAllSavoirFaire } from "@/data/savoir-faire";
import { SavoirFaireExplorer } from "@/components/v2/savoir-faire/explorer";
import type { SfItem, SfLabels } from "@/components/v2/savoir-faire/types";

export async function generateMetadata({
  params,
}: PageProps<"/[mode]/[locale]/savoir-faire">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = (await getDictionary(locale)).savoirFaire;
  return withSocial(locale, {
    title: `${t.meta.title} - Sinora`,
    description: t.meta.description,
    alternates: { canonical: `/${locale}/savoir-faire` },
  });
}

export default async function SavoirFairePage({
  params,
}: PageProps<"/[mode]/[locale]/savoir-faire">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Section de la nouvelle interface seulement : l'ancienne est figée.
  if ((await uiOf(params)) !== "v2") notFound();
  const dict = await getDictionary(locale);
  const t = dict.savoirFaire;

  const entries = getAllSavoirFaire();
  const covers = await Promise.all(entries.map(savoirFaireCover));
  const items: SfItem[] = entries.flatMap((entry, i) => {
    const city = getCityBySlug(entry.citySlug);
    if (!city) return [];
    const search = [
      entry.hanzi,
      entry.pinyin,
      city.name.zh,
      ...locales.flatMap((l) => [entry.name[l], entry.short[l], city.name[l]]),
    ].join(" ");
    return [
      {
        slug: entry.slug,
        href: localizedPath(`/savoir-faire/${entry.slug}`, locale),
        family: entry.family,
        name: entry.name[locale],
        short: entry.short[locale],
        city: city.name[locale],
        hanzi: entry.hanzi,
        lat: city.coordinates.lat,
        lng: city.coordinates.lng,
        months: entry.months,
        season: formatSeason(entry.months, locale, t),
        places: entry.places.length,
        image: covers[i]?.url ?? null,
        search,
      },
    ];
  });

  const labels: SfLabels = {
    title: t.title,
    intro: t.intro,
    search: t.search,
    searchLabel: t.searchLabel,
    filters: t.filters,
    all: t.all,
    seasonFilter: t.seasonFilter,
    families: t.families,
    list: t.list,
    map: t.map,
    places: t.places,
    inSeason: t.inSeason,
    open: t.open,
    close: t.close,
    count: t.count,
    empty: t.empty,
    cluster: t.cluster,
    mapLabel: t.mapLabel,
    unavailable: dict.maps.unavailable,
    gestures: dict.routePlanner.gestures,
  };

  return <SavoirFaireExplorer items={items} labels={labels} />;
}
