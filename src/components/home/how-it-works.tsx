import { Rail } from "@/components/ui/rail";
import Link from "next/link";
import {
  ArrowRight,
  CalendarArrowDown,
  CalendarDays,
  Compass,
  Luggage,
  Map,
  NotebookPen,
  PartyPopper,
  Stamp,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { Container } from "@/components/ui/container";

const icons: Record<string, LucideIcon> = {
  "calendar-days": CalendarDays,
  "party-popper": PartyPopper,
  compass: Compass,
  map: Map,
  luggage: Luggage,
  stamp: Stamp,
  notebook: NotebookPen,
  "calendar-arrow-down": CalendarArrowDown,
};

// Les trois temps du voyage, chacun avec les outils qui le servent.
export function HowItWorks({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section
      id="how"
      className="border-border bg-surface scroll-mt-20 border-y py-20 sm:py-24"
    >
      <Container>
        <SectionHeading title={dict.how.title} subtitle={dict.how.subtitle} />

        <Rail
          as="ol"
          className="mt-12"
          item="[&>*]:w-[85%]"
          cols="md:grid-cols-3"
        >
          {dict.how.steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-card border-border bg-background flex flex-col border p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-accent text-xs font-semibold tracking-wide uppercase">
                  {step.tag}
                </span>
                <span className="text-muted font-mono text-sm">
                  0{index + 1}
                </span>
              </div>
              <h3 className="text-foreground mt-4 text-xl font-semibold">
                {step.title}
              </h3>
              <p className="text-muted mt-2 text-sm leading-relaxed">
                {step.text}
              </p>
              <ul className="border-border mt-5 space-y-1 border-t pt-4">
                {step.links.map((link) => {
                  const Icon = icons[link.icon] ?? Compass;
                  return (
                    <li key={link.href}>
                      <Link
                        href={localizedPath(link.href, locale)}
                        className="group hover:bg-surface-muted -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors"
                      >
                        <span className="bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground grid size-9 shrink-0 place-items-center rounded-lg transition-colors">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-foreground block text-sm font-medium">
                            {link.title}
                          </span>
                          <span className="text-muted block text-xs">
                            {link.text}
                          </span>
                        </span>
                        <ArrowRight
                          className="text-muted group-hover:text-accent size-4 shrink-0 transition-colors"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </Rail>
      </Container>
    </section>
  );
}

// Titre de section réutilisable, centré.
export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <p className="text-muted mt-3 text-pretty">{subtitle}</p>
    </div>
  );
}
