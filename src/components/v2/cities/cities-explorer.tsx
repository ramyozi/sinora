"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { REGIONS, type City, type CityRegion } from "@/data/cities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import {
  CompactRow,
  regionClass,
  Thumb,
  Tile,
} from "@/components/v2/ui/primitives";
import { ViewSwitch } from "@/components/v2/ui/view-switch";
import type { ListView } from "@/lib/list-view/views";
import { matchesCity } from "./search";

const ExplorationMap = dynamic(
  () =>
    import("@/components/destinations/exploration-map").then(
      (m) => m.ExplorationMap,
    ),
  {
    ssr: false,
    loading: () => <div className="s-map h-[70vh] rounded-lg" />,
  },
);

/** Villes montrées par région avant « Voir les N autres ». */
const PREVIEW = 4;

interface Props {
  locale: Locale;
  dict: Dictionary;
  cities: City[];
  places: Record<string, number>;
  images: Record<string, WikiLeadImage | null>;
  initialQuery: string;
  initialRegion: CityRegion | null;
  initialView: ListView;
}

export function CitiesExplorer({
  locale,
  dict,
  cities,
  places,
  images,
  initialQuery,
  initialRegion,
  initialView,
}: Props) {
  const t = dict.beta.cities;
  const [query, setQuery] = useState(initialQuery);
  const [region, setRegion] = useState<CityRegion | null>(initialRegion);
  const [view, setView] = useState<ListView>(initialView);
  const [open, setOpen] = useState<Set<CityRegion>>(new Set());

  const filtered = useMemo(
    () =>
      cities.filter(
        (c) => (!region || c.region === region) && matchesCity(c, query),
      ),
    [cities, region, query],
  );
  const searching = query.trim().length > 0;
  const groups = REGIONS.map((r) => ({
    region: r,
    cities: filtered.filter((c) => c.region === r),
    total: cities.filter((c) => c.region === r).length,
  })).filter((g) => g.cities.length > 0);

  return (
    <>
      <section className="s-gnavy relative overflow-hidden">
        <div
          aria-hidden
          lang="zh-Hans"
          className="s-hz pointer-events-none absolute -top-5 -right-2.5 text-[150px] leading-none opacity-[.07] lg:text-[240px]"
        >
          中国
        </div>
        <div className="s-wrap relative pt-[22px] pb-5 lg:pt-10 lg:pb-10">
          <h1 className="s-h1">{fmt(t.title, { n: cities.length })}</h1>
          <p className="s-sm mt-1.5 text-[#b9c6da]">{t.subtitle}</p>
          <label className="s-field mt-3.5 h-[46px] max-w-xl">
            <Search className="size-[22px] flex-none" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
            />
          </label>
        </div>
      </section>

      <div className="s-wrap pt-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <ViewSwitch
            list="cities"
            current={view}
            labels={dict.beta.views}
            onChange={setView}
            className="lg:order-2 lg:w-[420px] lg:flex-none"
          />
          <div className="s-chips" role="group" aria-label={t.regions}>
            <button
              type="button"
              className="s-chip"
              aria-pressed={region === null}
              onClick={() => setRegion(null)}
            >
              {t.all}
            </button>
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                className="s-chip"
                aria-pressed={region === r}
                onClick={() => setRegion(region === r ? null : r)}
              >
                <i className={`s-sq ${regionClass(r)} size-2.5`} />
                {dict.labels.regions[r]}
              </button>
            ))}
          </div>
        </div>

        {view === "map" ? (
          <div className="mt-3.5 overflow-hidden rounded-lg">
            <ExplorationMap
              cities={filtered}
              locale={locale}
              dict={dict}
              beta
            />
          </div>
        ) : groups.length === 0 ? (
          <p className="s-card s-mut mt-3.5 p-4">{t.none}</p>
        ) : view === "grid" ? (
          <ul className="s-vgrid mt-3.5">
            {groups.flatMap((g) =>
              g.cities.map((city) => (
                <li key={city.slug}>
                  <Tile
                    href={localizedPath(`/destinations/${city.slug}`, locale)}
                    image={images[city.slug]}
                    title={
                      <>
                        <span
                          lang="zh-Hans"
                          className="s-hz mr-1.5 text-[var(--s-navy)]"
                        >
                          {city.name.zh}
                        </span>
                        {city.name[locale] !== city.name.zh
                          ? city.name[locale]
                          : null}
                      </>
                    }
                    sub={<span>{city.tagline[locale]}</span>}
                    meta={dict.labels.regions[city.region]}
                    region={city.region}
                  />
                </li>
              )),
            )}
          </ul>
        ) : view === "compact" ? (
          <ul className="s-card s-stack mt-3.5">
            {groups.flatMap((g) =>
              g.cities.map((city) => (
                <li key={city.slug}>
                  <CompactRow
                    href={localizedPath(`/destinations/${city.slug}`, locale)}
                    lead={
                      <span lang="zh-Hans" className="s-hz">
                        {city.name.zh}
                      </span>
                    }
                    title={city.name[locale]}
                    aside={`${dict.labels.regions[city.region]}, ${fmt(t.places, { n: places[city.slug] ?? 0 })}`}
                    region={city.region}
                  />
                </li>
              )),
            )}
          </ul>
        ) : (
          <div className="grid gap-x-6 lg:grid-cols-2">
            {groups.map((g) => {
              const expanded = searching || open.has(g.region);
              const shown = expanded ? g.cities : g.cities.slice(0, PREVIEW);
              const hidden = g.cities.length - shown.length;
              return (
                <section key={g.region} className="s-card mt-3.5 self-start">
                  <h2
                    className={`s-band ${regionClass(g.region)} h-[30px] justify-between text-[13px]`}
                  >
                    <span>
                      {fmt(t.line, { region: dict.labels.regions[g.region] })}
                    </span>
                    <span>{fmt(t.count, { n: g.total })}</span>
                  </h2>
                  <ul className="s-stack">
                    {shown.map((city) => (
                      <li key={city.slug}>
                        <Link
                          href={localizedPath(
                            `/destinations/${city.slug}`,
                            locale,
                          )}
                          className="s-row"
                        >
                          <Thumb
                            image={images[city.slug]}
                            width={72}
                            height={72}
                          />
                          <div className="s-i">
                            <div className="flex items-baseline gap-2">
                              <span
                                lang="zh-Hans"
                                className="s-hz text-[20px] text-[var(--s-navy)]"
                              >
                                {city.name.zh}
                              </span>
                              {city.name[locale] !== city.name.zh ? (
                                <span className="s-b">{city.name[locale]}</span>
                              ) : null}
                            </div>
                            <div className="s-m">
                              <span>{city.tagline[locale]}</span>
                            </div>
                            <div className="s-m">
                              {fmt(t.places, { n: places[city.slug] ?? 0 })}
                            </div>
                          </div>
                          <ChevronRight
                            className="size-[18px] flex-none text-[var(--s-mut)]"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {!searching && g.cities.length > PREVIEW ? (
                    <button
                      type="button"
                      className="s-lrow s-sm s-b min-h-[44px] w-full border-t border-[var(--s-sb)] text-[var(--s-navy)]"
                      aria-expanded={expanded}
                      onClick={() =>
                        setOpen((prev) => {
                          const next = new Set(prev);
                          if (next.has(g.region)) next.delete(g.region);
                          else next.add(g.region);
                          return next;
                        })
                      }
                    >
                      {hidden > 0 ? fmt(t.more, { n: hidden }) : t.less}
                      <ChevronRight
                        className={`size-[18px] transition-transform ${expanded ? "-rotate-90" : "rotate-90"}`}
                        aria-hidden
                      />
                    </button>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
