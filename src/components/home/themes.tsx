import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActivityCategory } from "@/data/activities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { Container } from "@/components/ui/container";
import { RemoteImage } from "@/components/ui/remote-image";
import { SectionHeading } from "./how-it-works";

export interface ThemeEntry {
  category: ActivityCategory;
  count: number;
  image: WikiLeadImage | null;
}

// Thèmes d'activités les mieux fournis, en cartes photo vers la liste filtrée.
export function Themes({
  locale,
  dict,
  themes,
}: {
  locale: Locale;
  dict: Dictionary;
  themes: ThemeEntry[];
}) {
  if (themes.length === 0) return null;
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          title={dict.themes.title}
          subtitle={dict.themes.subtitle}
        />

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {themes.map(({ category, count, image }) => (
            <li key={category}>
              <Link
                href={`${localizedPath("/activites", locale)}?category=${category}`}
                className="group bg-jade relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-4 sm:aspect-[16/10] sm:p-5"
              >
                {image && (
                  <RemoteImage
                    src={image.url}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
                <span className="relative text-white">
                  <span className="block text-lg font-semibold drop-shadow sm:text-xl">
                    {dict.activities.categories[category]}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-white/85 sm:text-sm">
                    {fmt(dict.themes.count, { n: count })}
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
