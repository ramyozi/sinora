import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { TimelineChecklist } from "@/components/pretrip/timeline/timeline-checklist";
import { PretripShell } from "@/components/pretrip/pretrip-shell";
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
    title: dict.pretrip.timeline.meta.title,
    description: dict.pretrip.timeline.meta.description,
    alternates: { canonical: `/${locale}/preparer/calendrier` },
  });
}

export default async function TimelinePage({
  params,
}: PageProps<"/[mode]/[locale]/preparer/calendrier">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const ui = await uiOf(params);

  return (
    <PretripShell
      ui={ui}
      locale={locale}
      title={dict.pretrip.modules.calendrier.title}
      summary={dict.pretrip.modules.calendrier.summary}
      backLabel={dict.beta.prepare.back}
      extra={
        <p className="text-muted mt-4 text-sm">{dict.pretrip.timeline.intro}</p>
      }
    >
      <TimelineChecklist locale={locale} dict={dict} />
    </PretripShell>
  );
}
