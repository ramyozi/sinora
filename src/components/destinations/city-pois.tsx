import { RemoteImage } from "@/components/ui/remote-image";
import { onImageBadge } from "@/lib/badge";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CityPOI, POICategory } from "@/data/cities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";

interface Props {
  pois: CityPOI[];
  images: Array<WikiLeadImage | null>;
  locale: Locale;
  dict: Dictionary;
}

const categoryColor: Record<POICategory, string> = {
  monument: "bg-accent/15 text-accent",
  quartier: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-400",
  marche: "bg-amber-500/15 text-amber-800 dark:text-amber-400",
  vue: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  experience: "bg-violet-500/15 text-violet-700 dark:text-violet-400",
  spot: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

// Liste des points d'interet d'une ville en cartes avec image, badge, tags.
// L'ancrage HTML id permet a la carte POI de focus et scroller.
export function CityPOIs({ pois, images, locale, dict }: Props) {
  if (pois.length === 0) return null;
  const pi = dict.destinations.pois;

  return (
    <section id="city-pois">
      <h2 className="text-foreground text-2xl font-semibold tracking-tight">
        {pi.title}
      </h2>
      <p className="text-muted mt-2 text-sm">{pi.subtitle}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pois.map((poi, idx) => {
          const img = images[idx] ?? null;
          return (
            <article
              key={poi.slug}
              id={`poi-${poi.slug}`}
              className="rounded-card border-border bg-surface hover:border-accent/40 target:border-accent overflow-hidden border transition-colors target:shadow-lg"
            >
              <div className="bg-surface-muted relative aspect-[4/3]">
                {img && (
                  <RemoteImage
                    src={img.url}
                    alt={poi.name[locale]}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                    className="object-cover"
                  />
                )}
                <span
                  className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-medium ${onImageBadge(categoryColor[poi.category])}`}
                >
                  {pi.categories[poi.category]}
                </span>
              </div>
              <div className="p-4">
                <h3 className="text-foreground text-base font-semibold">
                  {poi.name[locale]}
                </h3>
                <p className="text-muted mt-1 line-clamp-2 text-sm">
                  {poi.description[locale]}
                </p>
                {poi.tags && poi.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {poi.tags.map((tag, ti) => (
                      <span
                        key={ti}
                        className="bg-surface-muted text-foreground rounded-full px-2.5 py-0.5 text-xs"
                      >
                        {tag[locale]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
