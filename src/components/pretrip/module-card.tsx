import Link from "next/link";
import {
  Briefcase,
  CalendarClock,
  Languages,
  ShieldCheck,
  Smartphone,
  Stamp,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { PretripIcon, PretripModule } from "@/data/pretrip/modules";
import { cn } from "@/lib/cn";
import { localizedPath } from "@/lib/navigation";

const iconMap: Record<PretripIcon, LucideIcon> = {
  stamp: Stamp,
  smartphone: Smartphone,
  languages: Languages,
  "shield-check": ShieldCheck,
  "utensils-crossed": UtensilsCrossed,
  wallet: Wallet,
  briefcase: Briefcase,
  "calendar-clock": CalendarClock,
};

// Carte d'un module de préparation, désactivée tant que la page n'est pas livrée.
export function ModuleCard({
  module,
  locale,
  dict,
}: {
  module: PretripModule;
  locale: Locale;
  dict: Dictionary;
}) {
  const Icon = iconMap[module.icon];
  const meta = dict.pretrip.modules[module.slug];

  const baseClass =
    "group block h-full rounded-card border border-border bg-surface p-6 transition-colors";

  const inner = (
    <>
      <div className="flex items-center justify-between">
        <span className="bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground grid size-11 place-items-center rounded-xl transition-colors">
          <Icon className="size-5" />
        </span>
        {!module.available && (
          <span className="bg-surface-muted text-muted rounded-full px-2.5 py-1 text-xs font-medium">
            {dict.pretrip.soon}
          </span>
        )}
      </div>
      <h3 className="text-foreground mt-4 text-lg font-semibold">
        {meta.title}
      </h3>
      <p className="text-muted mt-2 text-sm leading-relaxed">{meta.summary}</p>
    </>
  );

  if (!module.available) {
    return (
      <div className={cn(baseClass, "opacity-60")} aria-disabled>
        {inner}
      </div>
    );
  }

  return (
    <Link
      href={localizedPath(`/preparer/${module.slug}`, locale)}
      className={cn(baseClass, "hover:border-accent/40")}
    >
      {inner}
    </Link>
  );
}
