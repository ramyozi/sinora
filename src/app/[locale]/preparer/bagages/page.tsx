import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { Container } from "@/components/ui/container";
import { PackingChecklist } from "@/components/pretrip/packing/packing-checklist";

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
}: PageProps<"/[locale]/preparer/bagages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    <Container className="space-y-14 py-16 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {dict.pretrip.modules.bagages.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">
          {dict.pretrip.modules.bagages.summary}
        </p>
      </header>

      <PackingChecklist locale={locale} dict={dict} />
    </Container>
  );
}
