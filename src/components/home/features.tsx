import {
  CalendarArrowDown,
  CalendarDays,
  Compass,
  Luggage,
  Map,
  PartyPopper,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "./how-it-works";

// Association clé d'icône (dictionnaire) -> composant Lucide.
const icons: Record<string, LucideIcon> = {
  "calendar-days": CalendarDays,
  "party-popper": PartyPopper,
  compass: Compass,
  map: Map,
  luggage: Luggage,
  "calendar-arrow-down": CalendarArrowDown,
};

// Grille des fonctionnalités phares du produit.
export function Features({ dict }: { dict: Dictionary }) {
  return (
    <section
      id="features"
      className="border-border bg-surface scroll-mt-20 border-y py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          title={dict.features.title}
          subtitle={dict.features.subtitle}
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dict.features.items.map((item) => {
            const Icon = icons[item.icon] ?? Compass;
            return (
              <article
                key={item.title}
                className="group rounded-card border-border bg-background hover:border-accent/40 border p-6 transition-colors"
              >
                <span className="bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground grid size-11 place-items-center rounded-xl transition-colors">
                  <Icon className="size-5" />
                </span>
                <h3 className="text-foreground mt-4 text-lg font-semibold">
                  {item.title}
                </h3>
                <p className="text-muted mt-2 text-sm leading-relaxed">
                  {item.text}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
