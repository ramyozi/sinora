import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { withSocial } from "@/lib/page-metadata";
import { getDictionary } from "@/i18n/dictionaries";
import { foodKeywords, foodTips } from "@/data/pretrip/food";
import { FoodTipCard } from "@/components/pretrip/food/food-tip-card";
import { FoodKeywordCard } from "@/components/pretrip/food/keyword-card";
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
    title: dict.pretrip.food.meta.title,
    description: dict.pretrip.food.meta.description,
    alternates: { canonical: `/${locale}/preparer/restaurants` },
  });
}

export default async function FoodPage({
  params,
}: PageProps<"/[mode]/[locale]/preparer/restaurants">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);

  const ui = await uiOf(params);

  return (
    <PretripShell
      ui={ui}
      locale={locale}
      title={dict.pretrip.modules.restaurants.title}
      summary={dict.pretrip.modules.restaurants.summary}
      backLabel={dict.beta.prepare.back}
    >
      <section>
        <h2 className="text-foreground text-2xl font-semibold tracking-tight">
          {dict.pretrip.food.tipsTitle}
        </h2>
        <p className="text-muted mt-2">{dict.pretrip.food.tipsSubtitle}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {foodTips.map((tip) => (
            <FoodTipCard key={tip.slug} tip={tip} locale={locale} dict={dict} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-foreground text-2xl font-semibold tracking-tight">
          {dict.pretrip.food.keywordsTitle}
        </h2>
        <p className="text-muted mt-2">{dict.pretrip.food.keywordsSubtitle}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {foodKeywords.map((keyword) => (
            <FoodKeywordCard
              key={keyword.slug}
              keyword={keyword}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      </section>
    </PretripShell>
  );
}
