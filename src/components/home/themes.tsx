import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActivityCategory } from "@/data/activities";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "./how-it-works";

export interface ThemeEntry {
  category: ActivityCategory;
  count: number;
}

// Themes d'activites les plus fournis, chacun menant a la liste filtree.
export function Themes({
  locale,
  dict,
  themes,
}: {
  locale: Locale;
  dict: Dictionary;
  themes: ThemeEntry[];
}) {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          title={dict.themes.title}
          subtitle={dict.themes.subtitle}
        />

        <ul className="mt-10 flex flex-wrap justify-center gap-2.5">
          {themes.map(({ category, count }) => (
            <li key={category}>
              <Link
                href={`${localizedPath("/activites", locale)}?category=${category}`}
                className="border-border bg-surface text-foreground hover:border-accent/50 hover:text-accent inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors"
              >
                {dict.activities.categories[category]}
                <span className="text-muted text-xs">
                  {fmt(dict.themes.count, { n: count })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
