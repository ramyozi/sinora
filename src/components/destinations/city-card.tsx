import { RemoteImage } from "@/components/ui/remote-image";
import Link from "next/link";
import { CalendarRange } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { regionGradient } from "./region-gradient";

// Carte d'une destination, vers sa page détaillée.
export function CityCard({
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
  const [minStay, maxStay] = city.recommendedStay;

  return (
    <Link
      href={localizedPath(`/destinations/${city.slug}`, locale)}
      className="group rounded-card border-border bg-surface hover:border-accent/40 flex flex-col overflow-hidden border transition-colors"
    >
      <div
        className={`relative flex h-44 items-end overflow-hidden p-5 ${
          image ? "" : `bg-gradient-to-br ${regionGradient[city.region]}`
        }`}
      >
        {image && (
          <>
            <RemoteImage
              src={image.url}
              alt={city.name[locale]}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
            />
          </>
        )}
        <span className="bg-background/80 text-muted absolute top-4 right-4 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur">
          {dict.labels.regions[city.region]}
        </span>
        <h2
          className={`text-2xl font-semibold tracking-tight drop-shadow ${
            image ? "relative text-white" : "text-foreground"
          }`}
        >
          {city.name[locale]}
        </h2>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-muted text-sm">{city.tagline[locale]}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {city.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="bg-surface-muted text-foreground rounded-full px-2.5 py-1 text-xs"
            >
              {dict.labels.tags[tag]}
            </span>
          ))}
        </div>

        <div className="border-border text-muted mt-4 flex items-center gap-1.5 border-t pt-3 text-xs">
          <CalendarRange className="size-3.5" />
          {minStay}–{maxStay} {dict.destinations.days}
        </div>
      </div>
    </Link>
  );
}
