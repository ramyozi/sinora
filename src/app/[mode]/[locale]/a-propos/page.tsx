import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  Code2,
  Compass,
  HardDrive,
  Luggage,
  Map,
  UserX,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { getAllCities } from "@/data/cities";
import { getAllEvents } from "@/data/events";
import { getAllActivities } from "@/data/activities";
import { phrases } from "@/data/pretrip/phrases";
import { localizedPath } from "@/lib/navigation";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

const REPO = "https://github.com/ramyozi/sinora";

const offerIcons: LucideIcon[] = [CalendarDays, Compass, Map, Luggage];
const principleIcons: LucideIcon[] = [UserX, HardDrive, WifiOff, Code2];

export async function generateMetadata({
  params,
}: PageProps<"/[mode]/[locale]/a-propos">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = (await getDictionary(locale)).legal.about;
  return withSocial(locale, {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${locale}/a-propos` },
  });
}

export default async function AboutPage({
  params,
}: PageProps<"/[mode]/[locale]/a-propos">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const t = dict.legal.about;

  const figures = [
    { value: getAllCities().length, label: t.figures.cities },
    { value: getAllEvents().length, label: t.figures.events },
    { value: getAllActivities().length, label: t.figures.activities },
    { value: phrases.length, label: t.figures.phrases },
  ];

  return (
    <Container className="space-y-20 py-14 sm:py-20">
      <header className="max-w-3xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {t.title}
        </h1>
        <p className="text-muted mt-5 text-lg text-pretty">{t.intro}</p>
        <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {figures.map((f) => (
            <div
              key={f.label}
              className="rounded-card border-border bg-surface border p-4"
            >
              <dd className="text-foreground text-3xl font-semibold tracking-tight tabular-nums">
                {f.value}
              </dd>
              <dt className="text-muted mt-1 text-sm">{f.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <section aria-labelledby="about-offer">
        <h2
          id="about-offer"
          className="text-foreground text-2xl font-semibold tracking-tight"
        >
          {t.offer.title}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {t.offer.items.map((item, i) => {
            const Icon = offerIcons[i] ?? Compass;
            return (
              <li key={item.title}>
                <Link
                  href={localizedPath(item.href, locale)}
                  className="group rounded-card border-border bg-surface hover:border-accent/40 flex h-full gap-4 border p-5 transition-colors"
                >
                  <span className="bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground grid size-11 shrink-0 place-items-center rounded-xl transition-colors">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="text-foreground block font-semibold">
                      {item.title}
                    </span>
                    <span className="text-muted mt-1 block text-sm leading-relaxed">
                      {item.text}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby="about-principles"
        className="rounded-card bg-[#10664c] p-6 text-white sm:p-10"
      >
        <h2
          id="about-principles"
          className="text-2xl font-semibold tracking-tight"
        >
          {t.principles.title}
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.principles.items.map((item, i) => {
            const Icon = principleIcons[i] ?? Code2;
            return (
              <li key={item.title}>
                <span className="grid size-11 place-items-center rounded-xl bg-white/15">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                  {item.text}
                </p>
              </li>
            );
          })}
        </ul>
        <Link
          href={localizedPath("/confidentialite", locale)}
          className="mt-8 inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4"
        >
          {t.principles.privacyLink}
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </section>

      <section aria-labelledby="about-sources">
        <h2
          id="about-sources"
          className="text-foreground text-2xl font-semibold tracking-tight"
        >
          {t.sources.title}
        </h2>
        <p className="text-muted mt-2 max-w-2xl">{t.sources.subtitle}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.sources.items.map((source) => (
            <li
              key={source.name}
              className="rounded-card border-border bg-surface flex flex-col border p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-foreground font-semibold">{source.name}</h3>
                {source.licence && (
                  <span className="bg-surface-muted text-muted shrink-0 rounded-full px-2.5 py-1 text-xs font-medium">
                    {source.licence}
                  </span>
                )}
              </div>
              <p className="text-muted mt-2 text-sm leading-relaxed">
                {source.text}
              </p>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium hover:underline"
              >
                {source.urlLabel}
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="about-contribute"
        className="rounded-card border-border bg-surface grid gap-8 border p-6 sm:p-10 lg:grid-cols-2"
      >
        <div>
          <h2
            id="about-contribute"
            className="text-foreground text-2xl font-semibold tracking-tight"
          >
            {t.contribute.title}
          </h2>
          <p className="text-muted mt-3 leading-relaxed">{t.contribute.text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`${REPO}/issues/new`}>{t.issues}</ButtonLink>
            <ButtonLink href={`${REPO}/releases`} variant="secondary">
              {t.changelog}
            </ButtonLink>
          </div>
        </div>
        <div className="bg-surface-muted rounded-xl p-5">
          <h3 className="text-foreground font-semibold">
            {t.disclaimer.title}
          </h3>
          <p className="text-muted mt-2 text-sm leading-relaxed">
            {t.disclaimer.text}
          </p>
        </div>
      </section>
    </Container>
  );
}
