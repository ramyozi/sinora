import { RemoteImage } from "@/components/ui/remote-image";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { regionGradient } from "./region-gradient";

// En-tête de la page ville : photo en arrière-plan si disponible, sinon dégradé.
export function CityHero({
  city,
  locale,
  dict,
  image,
}: {
  city: City;
  locale: Locale;
  dict: Dictionary;
  image?: WikiLeadImage | null;
}) {
  return (
    <header className="relative overflow-hidden" data-city-hero>
      {image ? (
        <>
          <RemoteImage
            src={image.largeUrl ?? image.url}
            alt={city.name[locale]}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover"
          />
          <div
            aria-hidden
            className="from-background via-background/70 to-background/20 absolute inset-0 -z-10 bg-gradient-to-t"
          />
        </>
      ) : (
        <div
          aria-hidden
          className={`absolute inset-0 -z-10 bg-gradient-to-br ${regionGradient[city.region]}`}
        />
      )}

      <Container
        className={image ? "py-16 sm:py-24 md:py-32" : "py-10 sm:py-14"}
      >
        <Link
          href={localizedPath("/destinations", locale)}
          className={`hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors ${
            image
              ? "bg-background/85 text-foreground rounded-full px-3 py-1 backdrop-blur"
              : "text-muted"
          }`}
        >
          <ArrowLeft className="size-4" />
          {dict.destinations.back}
        </Link>

        <span className="bg-background/85 text-foreground mt-6 block w-fit rounded-full px-3 py-1 text-xs font-medium backdrop-blur">
          {dict.labels.regions[city.region]}
        </span>
        <h1 className="text-foreground mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          {city.name[locale]}
        </h1>
        <p className="text-foreground/80 mt-2 text-lg text-pretty">
          {city.tagline[locale]}
        </p>

        <div className="mt-6">
          <ButtonLink
            href={`${localizedPath("/route-planner", locale)}?cities=${city.slug}`}
            size="md"
          >
            <Sparkles className="size-4" />
            {dict.destinations.addToPlanner}
          </ButtonLink>
        </div>
      </Container>

      {image && (
        <a
          href={image.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-background/70 text-muted hover:text-foreground absolute right-3 bottom-3 rounded-full px-2.5 py-1 text-xs backdrop-blur transition-colors"
        >
          {dict.destinations.imageCredit}
        </a>
      )}
    </header>
  );
}
