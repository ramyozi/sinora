import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActiveSeason } from "@/lib/season-theme";
import { localizedPath } from "@/lib/navigation";
import { fmt, formatIsoDate } from "@/lib/format";
import { SeasonMotifArt } from "./motif";

/** Carte de la fête en cours, sur l'accueil de la bêta. */
export function SeasonBanner({
  season,
  locale,
  dict,
}: {
  season: ActiveSeason;
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.beta.season;
  const { def, day, daysUntil } = season;
  const theme = t.themes[def.key];
  const when =
    daysUntil > 1
      ? fmt(t.inDays, { n: daysUntil })
      : daysUntil === 1
        ? t.tomorrow
        : daysUntil === 0
          ? t.today
          : t.ongoing;
  const from = new Date(`${day}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - Math.min(def.before, 3));
  const to = new Date(`${day}T00:00:00Z`);
  to.setUTCDate(to.getUTCDate() + Math.max(def.after, 3));
  const params = new URLSearchParams({
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  });
  if (def.eventCategory) params.set("category", def.eventCategory);

  return (
    <Link
      href={`${localizedPath("/events", locale)}?${params.toString()}`}
      className="s-card relative block overflow-hidden border-0 p-[18px] text-white lg:p-7"
      style={{ background: def.background }}
    >
      <SeasonMotifArt kind={def.motif} color={def.motifColor} />
      <div className="relative">
        <span
          className="s-tag text-[#1c2433]"
          style={{ background: def.accent, color: "#1c2433" }}
        >
          {when}
        </span>
        <div className="mt-2 flex items-baseline gap-3">
          <h2 className="s-h2" style={{ color: "#fff" }}>
            {theme.name}
          </h2>
          {theme.name !== def.hanzi ? (
            <span lang="zh-Hans" className="s-hz text-[22px] text-white/85">
              {def.hanzi}
            </span>
          ) : null}
        </div>
        <p className="s-sm mt-0.5 text-white/85 first-letter:uppercase">
          {formatIsoDate(day, locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <p className="s-sm mt-2 max-w-[52ch] text-white">{theme.tip}</p>
        <span className="s-sm s-b mt-3 inline-flex items-center gap-1">
          {t.events}
          <ChevronRight className="size-4" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
