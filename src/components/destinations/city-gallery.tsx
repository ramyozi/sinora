import { Rail } from "@/components/ui/rail";
import { RemoteImage } from "@/components/ui/remote-image";
import type { Dictionary } from "@/i18n/dictionaries";
import type { WikiGalleryImage } from "@/lib/api/providers/wiki-gallery";

interface Props {
  images: WikiGalleryImage[];
  title: string;
  dict: Dictionary;
}

// Galerie immersive : grille responsive, lazy-loaded.
export function CityGallery({ images, title, dict }: Props) {
  if (images.length === 0) return null;
  const label = dict.destinations.galleryLabel;
  const credit = dict.destinations.galleryCredit;

  return (
    <section>
      <h2 className="text-foreground text-2xl font-semibold tracking-tight">
        {label}
      </h2>
      <p className="text-muted mt-2 text-sm">
        {credit.replace("{topic}", title)}
      </p>
      <Rail className="mt-6" item="[&>*]:w-[70%]" label={label}>
        {images.map((img, idx) => (
          <figure
            key={img.filename || idx}
            className="rounded-card border-border bg-surface-muted relative overflow-hidden border"
          >
            <div className="relative aspect-[4/3]">
              <RemoteImage
                src={img.url}
                alt={img.caption ?? title}
                fill
                sizes="(max-width: 640px) 70vw, (max-width: 1024px) 50vw, 33vw"
                loading="lazy"
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            {img.caption && (
              <figcaption className="from-background/90 via-background/40 text-foreground absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t to-transparent px-3 py-2 text-xs">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </Rail>
    </section>
  );
}
