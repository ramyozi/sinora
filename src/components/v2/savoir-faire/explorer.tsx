"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  List,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { FAMILIES, type Family } from "@/data/savoir-faire";
import { matchesQuery } from "@/lib/savoir-faire";
import { throughSite } from "@/lib/media-proxy";
import { FamilyIcon, familyClass } from "./family";
import { plural, type SfItem, type SfLabels } from "./types";

// MapLibre ne se charge que dans le navigateur.
const SfMap = dynamic(() => import("./sf-map").then((m) => m.SfMap), {
  ssr: false,
  loading: () => <div className="sf-mapbox s-map" />,
});

const noSubscribe = () => () => {};

function Photo({ item, className }: { item: SfItem; className: string }) {
  return (
    <span className={`${className} ${familyClass(item.family)}`} aria-hidden>
      <span className="sf-photo-hz" lang="zh-Hans">
        {Array.from(item.hanzi)[0]}
      </span>
      {item.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={throughSite(item.image)}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : null}
    </span>
  );
}

function Meta({
  item,
  labels,
  month,
}: {
  item: SfItem;
  labels: SfLabels;
  month: number | null;
}) {
  const now =
    month !== null && item.months.length < 12 && item.months.includes(month);
  return (
    <span className="s-xs s-mut block">
      {now ? <span className="sf-now">{labels.inSeason}</span> : null}
      {item.season}
      {item.places > 0 ? ` · ${plural(labels.places, item.places)}` : null}
    </span>
  );
}

/**
 * Carte et liste des savoir-faire. Sur mobile, la carte prend l'écran avec
 * une seule barre de recherche ; la liste s'ouvre par un bouton. Sur grand
 * écran, la liste reste à gauche de la carte.
 */
export function SavoirFaireExplorer({
  items,
  labels,
}: {
  items: SfItem[];
  labels: SfLabels;
}) {
  const [query, setQuery] = useState("");
  const [families, setFamilies] = useState<Family[]>([]);
  // undefined : rien choisi encore, on met en avant un savoir-faire de saison.
  const [picked, setSelected] = useState<string | null | undefined>(undefined);
  const [view, setView] = useState<"map" | "list">("map");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [seasonOnly, setSeasonOnly] = useState(false);
  // Le mois se lit dans le navigateur : la page est servie depuis le cache.
  const month = useSyncExternalStore(
    noSubscribe,
    () => new Date().getMonth() + 1,
    () => null,
  );

  const inSeason = (i: SfItem) =>
    month !== null && i.months.length < 12 && i.months.includes(month);

  const visible = useMemo(() => {
    const now = (i: SfItem) =>
      month !== null && i.months.length < 12 && i.months.includes(month);
    const list = items.filter(
      (i) =>
        (families.length === 0 || families.includes(i.family)) &&
        (!seasonOnly || now(i)) &&
        matchesQuery(i.search, query),
    );
    // Ce qui est de saison passe en tête.
    return [...list].sort((a, b) => Number(now(b)) - Number(now(a)));
  }, [items, families, query, seasonOnly, month]);

  const selected =
    picked !== undefined ? picked : (items.find(inSeason)?.slug ?? null);

  const current = visible.find((i) => i.slug === selected) ?? null;

  const toggle = (f: Family) =>
    setFamilies((list) =>
      list.includes(f) ? list.filter((x) => x !== f) : [...list, f],
    );

  const chips = (
    <div className="sf-chips" role="group" aria-label={labels.filters}>
      <button
        type="button"
        className="s-chip"
        aria-pressed={families.length === 0 && !seasonOnly}
        onClick={() => {
          setFamilies([]);
          setSeasonOnly(false);
        }}
      >
        {labels.all}
      </button>
      <button
        type="button"
        className="s-chip sf-chip sf-chip-season"
        aria-pressed={seasonOnly}
        onClick={() => setSeasonOnly((v) => !v)}
      >
        <CalendarCheck className="size-4" aria-hidden />
        {labels.seasonFilter}
      </button>
      {FAMILIES.map((f) => (
        <button
          key={f}
          type="button"
          className={`s-chip sf-chip ${familyClass(f)}`}
          aria-pressed={families.includes(f)}
          onClick={() => toggle(f)}
        >
          <FamilyIcon family={f} className="size-4" />
          {labels.families[f]}
        </button>
      ))}
    </div>
  );

  return (
    <section className="sf-x" data-view={view}>
      <div className="sf-panel">
        <header className="sf-head">
          <h1 className="s-h2">{labels.title}</h1>
          <p className="s-sm s-mut mt-1">{labels.intro}</p>
        </header>
        <div className="sf-bar">
          <label className="s-field sf-search">
            <Search className="size-5 flex-none" aria-hidden />
            <span className="sr-only">{labels.searchLabel}</span>
            <input
              type="search"
              value={query}
              placeholder={labels.search}
              onChange={(e) => setQuery(e.target.value)}
              enterKeyHint="search"
            />
          </label>
          <button
            type="button"
            className="sf-filterbtn"
            aria-expanded={filtersOpen}
            aria-label={labels.filters}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {families.length + Number(seasonOnly) > 0 ? (
              <span className="sf-badge">
                {families.length + Number(seasonOnly)}
              </span>
            ) : null}
          </button>
        </div>
        <div className={filtersOpen ? "sf-filters sf-open" : "sf-filters"}>
          {chips}
        </div>
        <div className="sf-listwrap">
          <p className="s-xs s-mut sf-count" aria-live="polite">
            {plural(labels.count, visible.length)}
          </p>
          {visible.length === 0 ? (
            <p className="s-sm s-mut sf-empty">{labels.empty}</p>
          ) : (
            <ul className="sf-list">
              {visible.map((item) => (
                <li key={item.slug}>
                  <div
                    className={
                      item.slug === selected ? "sf-row sf-row-on" : "sf-row"
                    }
                  >
                    <button
                      type="button"
                      className="sf-rowpick"
                      aria-label={`${item.name}, ${item.city}`}
                      aria-pressed={item.slug === selected}
                      onClick={() => {
                        setSelected(item.slug);
                        setView("map");
                      }}
                    >
                      <Photo item={item} className="sf-photo sf-photo-s" />
                    </button>
                    <Link href={item.href} className="sf-rowtext">
                      <span className={`sf-fam ${familyClass(item.family)}`}>
                        <FamilyIcon family={item.family} className="size-3.5" />
                        {labels.families[item.family]} · {item.city}
                      </span>
                      <span className="s-b block">{item.name}</span>
                      <Meta item={item} labels={labels} month={month} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="sf-mapcol">
        <SfMap
          items={visible}
          selected={current?.slug ?? null}
          onSelect={setSelected}
          labels={labels}
        />
        {current ? (
          <div className={`sf-peek ${familyClass(current.family)}`}>
            <Link href={current.href} className="sf-peeklink">
              <Photo item={current} className="sf-photo sf-photo-m" />
              <span className="min-w-0 flex-1">
                <span className="sf-fam">
                  <FamilyIcon family={current.family} className="size-3.5" />
                  {current.city}
                </span>
                <span className="s-b line-clamp-2 block">{current.name}</span>
                <Meta item={current} labels={labels} month={month} />
              </span>
              <span className="sf-go" aria-hidden>
                <ArrowRight className="size-5" />
              </span>
              <span className="sr-only">{labels.open}</span>
            </Link>
            <button
              type="button"
              className="sf-peekclose"
              aria-label={labels.close}
              onClick={() => setSelected(null)}
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        className={current ? "sf-toggle sf-toggle-up" : "sf-toggle"}
        onClick={() => setView((v) => (v === "map" ? "list" : "map"))}
      >
        {view === "map" ? (
          <>
            <List className="size-4" aria-hidden />
            {labels.list}
          </>
        ) : (
          <>
            <MapIcon className="size-4" aria-hidden />
            {labels.map}
          </>
        )}
      </button>
    </section>
  );
}
