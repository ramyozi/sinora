import { CalendarRange, Sun, Users, Wallet } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localeMeta } from "@/i18n/config";
import type { City } from "@/data/cities";

// Repères clés d'une ville, présentés en cartes synthétiques.
export function CityFacts({
  city,
  locale,
  dict,
}: {
  city: City;
  locale: Locale;
  dict: Dictionary;
}) {
  const population = new Intl.NumberFormat(localeMeta[locale].htmlLang, {
    maximumFractionDigits: 1,
  }).format(city.population);
  const facts = [
    {
      icon: Users,
      label: dict.destinations.populationLabel,
      value: `${population} ${dict.destinations.millionShort}`,
    },
    {
      icon: CalendarRange,
      label: dict.destinations.stayLabel,
      value: `${city.recommendedStay[0]}–${city.recommendedStay[1]} ${dict.destinations.days}`,
    },
    {
      icon: Wallet,
      label: dict.destinations.budgetLabel,
      value: dict.labels.budget[city.budgetTier],
    },
    {
      icon: Sun,
      label: dict.destinations.bestSeasonLabel,
      value: city.bestSeasons
        .map((season) => dict.labels.seasons[season])
        .join(" · "),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="rounded-card border-border bg-surface border p-4 sm:p-5"
        >
          <fact.icon className="text-accent size-5" />
          <div className="text-muted mt-3 text-xs tracking-wide uppercase">
            {fact.label}
          </div>
          <div className="text-foreground mt-1 text-sm font-semibold sm:text-base">
            {fact.value}
          </div>
        </div>
      ))}
    </div>
  );
}
