import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";

const REPO = "https://github.com/ramyozi/sinora";

export async function generateMetadata({
  params,
}: PageProps<"/[mode]/[locale]/confidentialite">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = (await getDictionary(locale)).legal.privacy;
  return withSocial(locale, {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${locale}/confidentialite` },
  });
}

export default async function PrivacyPage({
  params,
}: PageProps<"/[mode]/[locale]/confidentialite">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const t = dict.legal.privacy;
  return (
    <LegalPage
      title={t.title}
      intro={t.intro}
      sections={t.sections}
      footnote={t.updated}
      links={[{ href: `${REPO}/issues/new`, label: dict.legal.about.issues }]}
    />
  );
}
