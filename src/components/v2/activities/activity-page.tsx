import Link from "next/link";
import { Clock, Plus, Users, Wallet } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Activity } from "@/data/activities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { formatDuration } from "@/components/activities/activity-visuals";
import { PhotoHero } from "@/components/v2/ui/primitives";
import { ChineseCardButton } from "@/components/trip/chinese-card";
import { PlacePhrases } from "@/components/v2/ui/place-phrases";
import { phrasesForPlace } from "@/data/pretrip/place-phrases";

const HAN = /[\u4e00-\u9fff]/;

/**
 * En-tête de la page activité de la bêta : photo, nom en caractères, faits
 * clés et ajout au voyage. Le corps (description, sources, infos pratiques)
 * reste celui de la page actuelle, passé en `children`.
 */
export function V2ActivityPage({
  activity,
  cover,
  cityName,
  cityNameZh,
  locale,
  dict,
  children,
}: {
  activity: Activity;
  cover: WikiLeadImage | null;
  cityName: string;
  /** Nom de la ville en caractères, pour la fiche à montrer. */
  cityNameZh: string;
  locale: Locale;
  dict: Dictionary;
  children: React.ReactNode;
}) {
  const a = dict.activities;
  const d = a.detail;
  const place =
    activity.district[locale] === cityName
      ? cityName
      : `${activity.district[locale]}, ${cityName}`;
  const facts = [
    {
      icon: Clock,
      label: d.durationLabel,
      value: formatDuration(
        activity.duration.minMinutes,
        activity.duration.maxMinutes,
        a.durationFormat.hShort,
        a.durationFormat.minShort,
      ),
    },
    { icon: Wallet, label: d.budgetLabel, value: a.budgets[activity.budget] },
    { icon: Users, label: d.crowdLabel, value: a.crowds[activity.crowd] },
  ];

  const osmAddress = activity.osm?.address;
  const chinesePlace = {
    key: `activity:${activity.slug}`,
    name: activity.title.zh || activity.title[locale],
    detail:
      osmAddress && HAN.test(osmAddress)
        ? osmAddress
        : activity.district.zh && activity.district.zh !== cityNameZh
          ? activity.district.zh
          : null,
    city: cityNameZh,
    lat: activity.coordinates.lat,
    lng: activity.coordinates.lng,
  };

  return (
    <article className="pb-8">
      <PhotoHero
        image={cover}
        caption={activity.coverIsIllustration ? a.illustrationNote : undefined}
        credit={
          activity.coverImageCredit && activity.coverImageAttribution
            ? {
                text: activity.coverImageCredit,
                href: activity.coverImageAttribution,
              }
            : undefined
        }
        back={{
          href: `${localizedPath("/activites", locale)}?city=${activity.citySlug}`,
          label: cityName,
        }}
        watermark={
          !cover && activity.title.zh ? (
            // Sans photo : le nom chinois en filigrane, comme une enseigne.
            <span
              aria-hidden
              lang="zh-Hans"
              className="s-hz pointer-events-none absolute -top-2 right-4 text-[clamp(96px,22vw,200px)] leading-none text-white/10 select-none lg:right-16"
            >
              {Array.from(activity.title.zh.trim()).slice(0, 2).join("")}
            </span>
          ) : null
        }
      >
        <span className="s-tag">{a.categories[activity.category]}</span>
        <h1 className="s-h1 relative mt-2 max-w-[24ch] text-white">
          {activity.title[locale]}
        </h1>
        {activity.title.zh && locale !== "zh" ? (
          <p lang="zh-Hans" className="s-hz mt-1 text-[20px] text-white/90">
            {activity.title.zh}
          </p>
        ) : null}
        <p className="s-sm mt-1 text-[#dfe6f0]">{place}</p>
      </PhotoHero>

      <div className="border-b border-[var(--s-bd)] bg-[var(--s-card)]">
        <div className="s-kv border-b-0 lg:mx-auto lg:max-w-[1200px]">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <Icon
                className="size-[18px] flex-none text-[var(--s-mut)]"
                aria-hidden
              />
              <div className="min-w-0">
                <div className="s-xs s-mut">{label}</div>
                <div className="s-sm s-b">{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="s-wrap pt-4">
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${localizedPath("/route-planner", locale)}?cities=${activity.citySlug}`}
            className="s-btn"
          >
            <Plus className="size-[18px]" aria-hidden />
            {d.planTrip}
          </Link>
          <ChineseCardButton
            place={chinesePlace}
            dict={dict}
            className="s-btn2"
            label={dict.beta.showInChinese}
          />
        </div>
        <div className="mt-6">{children}</div>
        <PlacePhrases
          phrases={phrasesForPlace(activity.category)}
          locale={locale}
          dict={dict}
        />
      </div>
    </article>
  );
}
