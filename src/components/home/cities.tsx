import { Rail } from "@/components/ui/rail";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getFeaturedCities } from "@/data/cities";
import { getWikiLeadImage } from "@/lib/api/providers/wiki-image";
import { Container } from "@/components/ui/container";
import { CityCard } from "@/components/destinations/city-card";
import { SectionHeading } from "./how-it-works";

// Aperçu des destinations mises en avant, depuis le dataset partagé.
export async function Cities({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const cities = getFeaturedCities();
  const images = await Promise.all(
    cities.map((city) => getWikiLeadImage(city.wikiTitle)),
  );

  return (
    <section
      id="cities"
      className="border-border bg-surface scroll-mt-20 border-t py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          title={dict.cities.title}
          subtitle={dict.cities.subtitle}
        />

        <Rail className="mt-12">
          {cities.map((city, i) => (
            <CityCard
              key={city.slug}
              city={city}
              image={images[i] ?? null}
              locale={locale}
              dict={dict}
            />
          ))}
        </Rail>
      </Container>
    </section>
  );
}
