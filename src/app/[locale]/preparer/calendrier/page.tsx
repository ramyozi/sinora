import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { Container } from "@/components/ui/container";
import { TimelineChecklist } from "@/components/pretrip/timeline/timeline-checklist";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return withSocial(locale, {
    title: dict.pretrip.timeline.meta.title,
    description: dict.pretrip.timeline.meta.description,
    alternates: { canonical: `/${locale}/preparer/calendrier` },
  });
}

export default async function TimelinePage({
  params,
}: PageProps<"/[locale]/preparer/calendrier">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    <Container className="space-y-14 py-16 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {dict.pretrip.modules.calendrier.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">
          {dict.pretrip.modules.calendrier.summary}
        </p>
        <p className="text-muted mt-4 text-sm">{dict.pretrip.timeline.intro}</p>
      </header>

      <TimelineChecklist locale={locale} dict={dict} />
    </Container>
  );
}
