import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { LearningResources } from "@/components/pretrip/learning-resources";
import { PhrasesExplorer } from "@/components/pretrip/phrases/phrases-explorer";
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
    title: dict.pretrip.phrases.meta.title,
    description: dict.pretrip.phrases.meta.description,
    alternates: { canonical: `/${locale}/preparer/phrases` },
  });
}

export default async function PhrasesPage({
  params,
}: PageProps<"/[mode]/[locale]/preparer/phrases">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const ui = await uiOf(params);

  return (
    <PretripShell
      ui={ui}
      locale={locale}
      title={dict.pretrip.modules.phrases.title}
      summary={dict.pretrip.modules.phrases.summary}
      backLabel={dict.beta.prepare.back}
    >
      <PhrasesExplorer locale={locale} dict={dict} />

      <LearningResources locale={locale} dict={dict} />
    </PretripShell>
  );
}
