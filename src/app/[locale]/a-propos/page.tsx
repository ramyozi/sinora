import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { LegalPage } from "@/components/legal/legal-page";

const REPO = "https://github.com/ramyozi/sinora";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/a-propos">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = (await getDictionary(locale)).legal.about;
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${locale}/a-propos` },
  };
}

export default async function AboutPage({
  params,
}: PageProps<"/[locale]/a-propos">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  const t = dict.legal.about;
  return (
    <LegalPage
      title={t.title}
      intro={t.intro}
      sections={t.sections}
      links={[
        { href: `${REPO}/issues/new`, label: t.issues },
        { href: `${REPO}/releases`, label: t.changelog },
      ]}
    />
  );
}
