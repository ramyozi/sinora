import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { pretripModules } from "@/data/pretrip/modules";
import { Container } from "@/components/ui/container";
import { ModuleCard } from "@/components/pretrip/module-card";
import { PrepDashboard } from "@/components/pretrip/prep-dashboard";
import { FeaturedTools } from "@/components/pretrip/featured-tools";
import { PretripShell } from "@/components/pretrip/pretrip-shell";
import { LinkRow } from "@/components/v2/ui/primitives";
import { localizedPath } from "@/lib/navigation";
import { uiOf } from "@/lib/render-mode";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: dict.pretrip.meta.title,
    description: dict.pretrip.meta.description,
    alternates: { canonical: `/${locale}/preparer` },
  });
}

export default async function PreparerHubPage({
  params,
}: PageProps<"/[mode]/[locale]/preparer">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  if ((await uiOf(params)) === "v2") {
    return (
      <PretripShell
        ui="v2"
        locale={locale}
        title={dict.pretrip.title}
        summary={dict.pretrip.subtitle}
      >
        <PrepDashboard locale={locale} dict={dict} />
        <section>
          <h2 className="s-h2 mb-3">{dict.pretrip.modulesTitle}</h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            {pretripModules.map((module) => (
              <li key={module.slug} className="s-card">
                <LinkRow
                  href={localizedPath(`/preparer/${module.slug}`, locale)}
                >
                  <span className="s-b block">
                    {dict.pretrip.modules[module.slug].title}
                  </span>
                  <span className="s-sm s-mut block">
                    {dict.pretrip.modules[module.slug].summary}
                  </span>
                </LinkRow>
              </li>
            ))}
          </ul>
        </section>
        <FeaturedTools locale={locale} dict={dict} />
      </PretripShell>
    );
  }

  return (
    <Container className="space-y-14 py-16 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {dict.pretrip.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">{dict.pretrip.subtitle}</p>
      </header>

      <PrepDashboard locale={locale} dict={dict} />

      <FeaturedTools locale={locale} dict={dict} />

      <section>
        <h2 className="text-foreground text-2xl font-semibold tracking-tight">
          {dict.pretrip.modulesTitle}
        </h2>
        <p className="text-muted mt-2">{dict.pretrip.modulesSubtitle}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pretripModules.map((module) => (
            <ModuleCard
              key={module.slug}
              module={module}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      </section>
    </Container>
  );
}
