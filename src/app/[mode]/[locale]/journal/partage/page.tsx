import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getTripCatalog } from "@/lib/trip-catalog";
import { Container } from "@/components/ui/container";
import { SharedTripView } from "@/components/trip/shared-trip-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: `${dict.journal.share.title} - Sinora`,
    // Le voyage est dans le fragment de l'adresse : rien à indexer.
    robots: { index: false, follow: false },
  });
}

// Voyage reçu par lien. Le serveur ne voit jamais le voyage, placé après le
// « # » : il fournit seulement les traductions et les noms des villes, le
// composant client décode le fragment.
export default async function SharedTripPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const { cities } = getTripCatalog(locale);
  return (
    <Container className="py-6 sm:py-10">
      <SharedTripView
        locale={locale}
        dict={dict}
        cityNames={Object.fromEntries(cities.map((c) => [c.slug, c.name]))}
      />
    </Container>
  );
}
