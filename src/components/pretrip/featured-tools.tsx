import Link from "next/link";
import { ArrowRight, Calculator, Stamp, Volume2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";

// Les trois outils interactifs du hub, mis en avant devant les fiches.
export function FeaturedTools({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.featured;
  const tools = [
    { key: "visa", icon: Stamp, href: "/preparer/visa" },
    { key: "budget", icon: Calculator, href: "/preparer/budget" },
    { key: "phrases", icon: Volume2, href: "/preparer/phrases" },
  ] as const;

  return (
    <section aria-labelledby="featured-tools-title">
      <h2
        id="featured-tools-title"
        className="text-foreground text-2xl font-semibold tracking-tight"
      >
        {t.title}
      </h2>
      <p className="text-muted mt-2">{t.subtitle}</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {tools.map(({ key, icon: Icon, href }) => (
          <li key={key}>
            <Link
              href={localizedPath(href, locale)}
              className="group rounded-card border-border bg-surface hover:border-accent/40 flex h-full flex-col border p-6 transition-colors"
            >
              <span className="bg-accent text-accent-foreground grid size-11 place-items-center rounded-xl">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="text-foreground mt-4 text-lg font-semibold">
                {t.items[key].title}
              </h3>
              <p className="text-muted mt-2 text-sm leading-relaxed">
                {t.items[key].body}
              </p>
              <span className="text-accent mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium">
                {t.items[key].cta}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
