import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { Container } from "@/components/ui/container";
import { LearningResources } from "@/components/pretrip/learning-resources";
import { PhrasesExplorer } from "@/components/pretrip/phrases/phrases-explorer";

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
}: PageProps<"/[locale]/preparer/phrases">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  return (
    <Container className="space-y-14 py-16 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {dict.pretrip.modules.phrases.title}
        </h1>
        <p className="text-muted mt-3 text-pretty">
          {dict.pretrip.modules.phrases.summary}
        </p>
      </header>

      <PhrasesExplorer locale={locale} dict={dict} />

      <LearningResources locale={locale} dict={dict} />
    </Container>
  );
}
