import Link from "next/link";
import { ArrowRight, CalendarRange, CloudSun, PartyPopper } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatDateRange, formatIsoDate } from "@/lib/format";
import type { Highlight } from "@/lib/home-highlights";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export interface HeroData {
  cityCount: number;
  upcomingEvents: number;
  activityCount: number;
  highlight: Highlight | null;
  highlightCity: string | null;
  /** Mois courant (yyyy-mm) et nombre d'evenements qui le touchent. */
  month: string;
  monthEvents: number;
}

// Section d'ouverture : accroche, appels a l'action et apercu tire des
// donnees reelles (prochain temps fort, evenements du mois, villes).
export function Hero({
  locale,
  dict,
  data,
}: {
  locale: Locale;
  dict: Dictionary;
  data: HeroData;
}) {
  const h = dict.hero;
  const stats = [
    { value: data.cityCount, label: h.stats.cities },
    { value: data.upcomingEvents, label: h.stats.events },
    { value: data.activityCount, label: h.stats.activities },
  ];
  return (
    <section className="relative overflow-hidden">
      {/* Halo d'accent et grille decorative. */}
      <div
        aria-hidden
        className="bg-accent/15 pointer-events-none absolute inset-x-0 -top-32 mx-auto h-[28rem] w-[48rem] max-w-full rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:32px_32px] opacity-50"
      />

      <Container className="relative py-16 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="border-border bg-surface text-muted inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium">
            <span className="bg-accent size-1.5 rounded-full" />
            {h.badge}
          </span>

          <h1 className="text-foreground mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            {h.title} <span className="text-accent">{h.titleAccent}</span>
          </h1>

          <p className="text-muted mx-auto mt-5 max-w-xl text-base text-pretty sm:text-lg">
            {h.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink
              href={`${localizedPath("/route-planner", locale)}?mode=base`}
              size="lg"
            >
              {h.ctaPrimary}
              <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink
              href={localizedPath("/events", locale)}
              size="lg"
              variant="secondary"
            >
              {h.ctaSecondary}
            </ButtonLink>
          </div>
        </div>

        <ul className="relative mx-auto mt-14 grid max-w-3xl gap-3 sm:grid-cols-3 sm:gap-4">
          {data.highlight && (
            <PreviewCard
              href={localizedPath(
                `/events/${data.highlight.event.slug}`,
                locale,
              )}
              icon={<PartyPopper className="size-5" />}
              accent="text-accent"
              label={h.cards.next}
              value={data.highlight.event.title[locale]}
              note={[
                formatDateRange(
                  data.highlight.occurrence.start,
                  data.highlight.occurrence.end,
                  locale,
                ),
                data.highlightCity,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          )}
          <PreviewCard
            href={`${localizedPath("/events", locale)}?from=${data.month}-01&to=${lastDayOfMonth(data.month)}`}
            icon={<CalendarRange className="size-5" />}
            accent="text-jade"
            label={h.cards.month}
            value={fmt(h.cards.monthValue, { n: data.monthEvents })}
            note={formatIsoDate(`${data.month}-01`, locale, {
              month: "long",
              year: "numeric",
            })}
          />
          <PreviewCard
            href={localizedPath("/destinations", locale)}
            icon={<CloudSun className="size-5" />}
            accent="text-amber-800 dark:text-amber-400"
            label={h.cards.cities}
            value={fmt(h.cards.citiesValue, { n: data.cityCount })}
            note={h.cards.citiesNote}
          />
        </ul>

        <ul className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-4">
          {stats.map((stat) => (
            <li key={stat.label} className="text-center">
              <div className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
                {stat.value}
              </div>
              <div className="text-muted mt-1 text-xs sm:text-sm">
                {stat.label}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function lastDayOfMonth(month: string): string {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
}

function PreviewCard({
  href,
  icon,
  accent,
  label,
  value,
  note,
}: {
  href: string;
  icon: React.ReactNode;
  accent: string;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="border-border bg-surface hover:border-accent/40 group flex h-full flex-col rounded-2xl border p-4 text-left shadow-sm transition-colors"
      >
        <span
          className={`flex items-center gap-2 text-xs font-medium ${accent}`}
        >
          {icon}
          {label}
        </span>
        <span className="text-foreground group-hover:text-accent mt-3 line-clamp-2 text-lg leading-snug font-semibold tracking-tight transition-colors">
          {value}
        </span>
        <span className="text-muted mt-auto pt-1 text-xs">{note}</span>
      </Link>
    </li>
  );
}
