import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { withSocial } from "@/lib/page-metadata";
import { uiOf } from "@/lib/render-mode";
import { activityCover, savoirFaireCover } from "@/lib/savoir-faire.server";
import { getActivityBySlug, type Activity } from "@/data/activities";
import { getCityBySlug } from "@/data/cities";
import { getAllSavoirFaire, getSavoirFaireBySlug } from "@/data/savoir-faire";
import { CraftPage } from "@/components/v2/savoir-faire/craft-page";

/** Autres savoir-faire proposés en bas de fiche. */
const OTHERS = 4;

// Dépend du jour (mois en cours, événements à venir) : refaite au plus une
// fois par jour.
export const revalidate = 86400;

export function generateStaticParams() {
  return getAllSavoirFaire().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[mode]/[locale]/savoir-faire/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const entry = getSavoirFaireBySlug(slug);
  if (!entry) return {};
  const city = getCityBySlug(entry.citySlug);
  const cover = await savoirFaireCover(entry);
  return withSocial(
    locale,
    {
      title: `${entry.name[locale]}${city ? `, ${city.name[locale]}` : ""} - Sinora`,
      description: entry.tagline[locale],
      alternates: { canonical: `/${locale}/savoir-faire/${slug}` },
    },
    cover ? { url: cover.url, alt: entry.name[locale] } : null,
  );
}

export default async function SavoirFaireDetailPage({
  params,
}: PageProps<"/[mode]/[locale]/savoir-faire/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  if ((await uiOf(params)) !== "v2") notFound();
  const entry = getSavoirFaireBySlug(slug);
  const city = entry ? getCityBySlug(entry.citySlug) : undefined;
  if (!entry || !city) notFound();
  const dict = await getDictionary(locale);

  const activities = entry.places
    .map(getActivityBySlug)
    .filter((a): a is Activity => a !== undefined);
  // Même famille d'abord, puis les autres.
  const others = getAllSavoirFaire()
    .filter((s) => s.slug !== entry.slug)
    .sort(
      (a, b) =>
        Number(b.family === entry.family) - Number(a.family === entry.family),
    )
    .slice(0, OTHERS);

  const [cover, placeImages, otherImages] = await Promise.all([
    savoirFaireCover(entry),
    Promise.all(activities.map(activityCover)),
    Promise.all(others.map(savoirFaireCover)),
  ]);

  return (
    <CraftPage
      entry={entry}
      city={city}
      cover={cover}
      places={activities.map((activity, i) => ({
        activity,
        image: placeImages[i] ?? null,
      }))}
      others={others.map((o, i) => ({
        entry: o,
        cityName: getCityBySlug(o.citySlug)?.name[locale] ?? o.citySlug,
        image: otherImages[i] ?? null,
      }))}
      month={new Date().getMonth() + 1}
      locale={locale}
      dict={dict}
    />
  );
}
