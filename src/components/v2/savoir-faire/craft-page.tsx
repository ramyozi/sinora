import Link from "next/link";
import { ArrowRight, Gift, MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Activity } from "@/data/activities";
import type { City } from "@/data/cities";
import type { SavoirFaire } from "@/data/savoir-faire";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { fmt } from "@/lib/format";
import { localizedPath } from "@/lib/navigation";
import { formatSeason, monthName, nextSeasonStart } from "@/lib/savoir-faire";
import { PhotoHero, SectionHead, Thumb } from "@/components/v2/ui/primitives";
import { ActivityTile } from "@/components/v2/activities/activity-tile";
import { FamilyIcon, familyClass } from "./family";
import { SpeakButton } from "./speak-button";

export interface CraftPlace {
  activity: Activity;
  image: WikiLeadImage | null;
}

export interface OtherCraft {
  entry: SavoirFaire;
  cityName: string;
  image: WikiLeadImage | null;
}

/**
 * Fiche d'un savoir-faire : une photo plein cadre, puis des chapitres courts
 * (le geste, où le vivre, la saison, une journée, les mots, à rapporter),
 * aux couleurs de sa famille.
 */
export function CraftPage({
  entry,
  city,
  cover,
  places,
  others,
  month,
  locale,
  dict,
}: {
  entry: SavoirFaire;
  city: City;
  cover: WikiLeadImage | null;
  places: CraftPlace[];
  others: OtherCraft[];
  /** Mois en cours (1 à 12), pour le repère sur le calendrier. */
  month: number;
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.savoirFaire;
  const d = t.detail;
  const path = (p: string) => localizedPath(p, locale);
  const glyphs = Array.from(entry.hanzi).slice(0, 4);
  const allYear = entry.months.length >= 12;
  const isNow = !allYear && entry.months.includes(month);
  const next = isNow ? null : nextSeasonStart(entry.months, month);

  return (
    <article className={`sf-craft ${familyClass(entry.family)}`}>
      <PhotoHero
        image={cover}
        back={{ href: path("/savoir-faire"), label: d.back }}
        credit={cover ? { text: d.credit, href: cover.articleUrl } : undefined}
        watermark={
          <span aria-hidden lang="zh-Hans" className="sf-vert s-hz">
            {glyphs.join("")}
          </span>
        }
      >
        <span className="sf-badge2">
          <FamilyIcon family={entry.family} className="size-4" />
          {t.families[entry.family]}
        </span>
        <h1 className="s-h1 relative mt-2 max-w-[20ch] text-white">
          {entry.name[locale]}
        </h1>
        <p className="s-sm relative mt-1 flex items-center gap-1 text-[#dfe6f0]">
          <MapPin className="size-4" aria-hidden />
          {city.name[locale]}
          {locale !== "zh" ? (
            <span lang="zh-Hans" className="s-hz ml-1">
              {city.name.zh}
            </span>
          ) : null}
        </p>
        <p className="relative mt-3 max-w-[52ch] text-[15px] leading-snug text-white/95">
          {entry.tagline[locale]}
        </p>
      </PhotoHero>

      <div className="s-wrap">
        <section className="s-sec sf-chapter">
          <SectionHead title={d.gesture} />
          <div className="sf-gesture">
            <p className="sf-bighz">
              <span lang="zh-Hans" className="s-hz">
                {entry.hanzi}
              </span>
              <span className="s-sm s-mut block">{entry.pinyin}</span>
            </p>
            <p className="sf-prose">{entry.gesture[locale]}</p>
          </div>
        </section>

        {places.length > 0 ? (
          <section className="s-sec sf-chapter">
            <SectionHead title={d.where} />
            <div className="s-rail lg:grid! lg:grid-cols-3 lg:overflow-visible! lg:px-0!">
              {places.map(({ activity, image }) => (
                <Link
                  key={activity.slug}
                  href={path(`/activites/${activity.slug}`)}
                  className="s-acard"
                  style={{ flexBasis: 220 }}
                >
                  <Thumb
                    image={image}
                    className="block h-[132px] w-full object-cover"
                    fill
                    fallback={(p) => (
                      <ActivityTile
                        category={activity.category}
                        hanzi={activity.title.zh}
                        className={`${p.className} rounded-none`}
                      />
                    )}
                  />
                  <div className="s-p">
                    <div className="s-xs s-mut">
                      {dict.activities.categories[activity.category]}
                    </div>
                    <div className="s-b mt-[3px] line-clamp-2">
                      {activity.title[locale]}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="s-sec sf-chapter">
          <SectionHead title={d.when} />
          <div className="sf-season">
            <p className="s-b">{formatSeason(entry.months, locale, t)}</p>
            {isNow ? (
              <p className="sf-seasonnow sf-is-now">{d.now}</p>
            ) : next !== null ? (
              <p className="sf-seasonnow">
                {fmt(d.next, { month: monthName(next, locale) })}
              </p>
            ) : null}
            <ol className="sf-months" aria-hidden>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <li
                  key={m}
                  className={[
                    entry.months.includes(m) ? "sf-m-on" : "",
                    m === month ? "sf-m-now" : "",
                  ].join(" ")}
                >
                  <span className="sf-mbar" />
                  <span className="sf-mname">
                    {locale === "zh"
                      ? `${m}月`
                      : monthName(m, locale, "short").charAt(0).toUpperCase()}
                  </span>
                </li>
              ))}
            </ol>
            <p className="s-sm s-mut mt-3">{entry.seasonNote[locale]}</p>
          </div>
        </section>

        <section className="s-sec sf-chapter">
          <SectionHead title={d.day} />
          <ol className="sf-day">
            {entry.day.map((step) => (
              <li key={step.time}>
                <span className="sf-time">{step.time}</span>
                <span className="sf-step">{step.text[locale]}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="lg:grid lg:grid-cols-2 lg:gap-10">
          <section className="s-sec sf-chapter">
            <SectionHead title={d.words} />
            <ul className="sf-words">
              {entry.words.map((w) => (
                <li key={w.hanzi}>
                  <span lang="zh-Hans" className="s-hz sf-wordhz">
                    {w.hanzi}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="s-sm block">{w.pinyin}</span>
                    {locale !== "zh" ? (
                      <span className="s-xs s-mut block">
                        {w.meaning[locale]}
                      </span>
                    ) : null}
                  </span>
                  <SpeakButton text={w.hanzi} label={d.listen} />
                </li>
              ))}
            </ul>
          </section>

          <section className="s-sec sf-chapter">
            <SectionHead title={d.bring} />
            <ul className="sf-bring">
              {entry.souvenirs.map((s) => (
                <li key={s.fr}>
                  <Gift className="size-[18px] flex-none" aria-hidden />
                  <span>{s[locale]}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="s-sec">
          <Link
            href={path(`/destinations/${city.slug}`)}
            className="sf-citylink"
          >
            <span className="s-b">
              {fmt(d.city, { city: city.name[locale] })}
            </span>
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </section>

        {others.length > 0 ? (
          <section className="s-sec pb-10">
            <SectionHead
              title={d.others}
              href={path("/savoir-faire")}
              linkLabel={t.map}
            />
            <div className="s-rail lg:grid! lg:grid-cols-4 lg:overflow-visible! lg:px-0!">
              {others.map(({ entry: o, cityName, image }) => (
                <Link
                  key={o.slug}
                  href={path(`/savoir-faire/${o.slug}`)}
                  className={`s-acard ${familyClass(o.family)}`}
                  style={{ flexBasis: 180 }}
                >
                  <Thumb
                    image={image}
                    className="block h-[110px] w-full object-cover"
                    fill
                    fallback={(p) => (
                      <span className={`${p.className} sf-tilefam`} aria-hidden>
                        <FamilyIcon family={o.family} className="size-7" />
                      </span>
                    )}
                  />
                  <div className="s-p">
                    <div className="sf-fam">
                      <FamilyIcon family={o.family} className="size-3.5" />
                      {cityName}
                    </div>
                    <div className="s-b mt-[3px] line-clamp-2">
                      {o.name[locale]}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}
