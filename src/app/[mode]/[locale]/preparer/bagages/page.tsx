import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { PackingChecklist } from "@/components/pretrip/packing/packing-checklist";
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
    title: dict.pretrip.packing.meta.title,
    description: dict.pretrip.packing.meta.description,
    alternates: { canonical: `/${locale}/preparer/bagages` },
  });
}

export default async function PackingPage({
  params,
}: PageProps<"/[mode]/[locale]/preparer/bagages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const ui = await uiOf(params);

  return (
    <PretripShell
      ui={ui}
      locale={locale}
      title={dict.pretrip.modules.bagages.title}
      summary={dict.pretrip.modules.bagages.summary}
      backLabel={dict.beta.prepare.back}
    >
      <PackingChecklist locale={locale} dict={dict} />
    </PretripShell>
  );
}
