import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Activity, ActivityCategory } from "@/data/activities";
import type { WikiLeadImage } from "@/lib/api/providers/wiki-image";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { ActivityTile } from "./activity-tile";
import { Thumb } from "@/components/v2/ui/primitives";
import { CitySelect } from "./city-select";

export type Params = Record<string, string | undefined>;

/** Lien vers la liste avec certains paramètres changés (null les retire). */
export function withParams(
  base: string,
  params: Params,
  patch: Record<string, string | null>,
): string {
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && k !== "page") next.set(k, v);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) next.delete(k);
    else next.set(k, v);
  }
  const qs = next.toString();
  return qs ? `${base}?${qs}` : base;
}

function toggleInList(raw: string | undefined, value: string): string | null {
  const list = raw ? raw.split(",").filter(Boolean) : [];
  const next = list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
  return next.length > 0 ? next.join(",") : null;
}

export function V2ActivitiesList({
  locale,
  dict,
  title,
  total,
  entries,
  params,
  categories,
  cities,
  sorts,
  page,
  totalPages,
}: {
  locale: Locale;
  dict: Dictionary;
  title: string;
  total: number;
  entries: { activity: Activity; image: WikiLeadImage | null }[];
  params: Params;
  categories: { category: ActivityCategory; count: number }[];
  cities: { slug: string; name: string }[];
  sorts: string[];
  page: number;
  totalPages: number;
}) {
  const t = dict.beta.todo;
  const a = dict.activities;
  const base = localizedPath("/activites", locale);
  const active = (params.category ?? "").split(",").filter(Boolean);
  const sort = params.sort ?? "editorial";
  const filtered = Object.keys(params).some((k) => k !== "page");

  return (
    <>
      <section className="s-gnavy">
        <div className="s-wrap pt-[22px] pb-5 lg:pt-10 lg:pb-8">
          <h1 className="s-h1">{title}</h1>
          <p className="s-sm mt-1.5 text-[#b9c6da]">
            {fmt(t.subtitle, {
              n: new Intl.NumberFormat(locale).format(total),
            })}
          </p>
          <div className="mt-3.5 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <form
              action={base}
              role="search"
              className="s-field h-[46px] sm:flex-1"
            >
              <Search className="size-[22px] flex-none" aria-hidden />
              <input
                type="search"
                name="q"
                defaultValue={params.q ?? ""}
                placeholder={t.search}
                aria-label={t.search}
              />
              {Object.entries(params)
                .filter(([k, v]) => v && k !== "q" && k !== "page")
                .map(([k, v]) => (
                  <input key={k} type="hidden" name={k} value={v} />
                ))}
            </form>
            <CitySelect
              cities={cities}
              current={params.city ?? ""}
              label={t.city}
              allLabel={t.allCities}
            />
          </div>
        </div>
      </section>

      <div className="s-wrap pt-3.5 pb-8">
        <div className="s-chips" role="group" aria-label={t.categories}>
          {categories.map(({ category }) => (
            <Link
              key={category}
              href={withParams(base, params, {
                category: toggleInList(params.category, category),
              })}
              className={`s-chip ${active.includes(category) ? "s-on" : ""}`}
              aria-current={active.includes(category) ? "true" : undefined}
            >
              {a.categories[category]}
            </Link>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="s-sm s-b" aria-live="polite">
            {total === 1 ? t.resultsOne : fmt(t.results, { n: total })}
          </span>
          <div className="flex items-center gap-3">
            {filtered ? (
              <Link
                href={base}
                className="s-sm s-b text-[var(--s-navy)] underline"
              >
                {t.reset}
              </Link>
            ) : null}
          </div>
        </div>

        <nav className="s-chips mt-2" aria-label={t.sort}>
          {sorts.map((s) => (
            <Link
              key={s}
              href={withParams(base, params, {
                sort: s === "editorial" ? null : s,
              })}
              aria-current={sort === s ? "page" : undefined}
              className={`s-chip ${sort === s ? "s-on" : ""}`}
            >
              {a.filters.sorts[s as keyof typeof a.filters.sorts]}
            </Link>
          ))}
        </nav>

        <div id="activities-results" className="scroll-mt-24">
          {entries.length === 0 ? (
            <p className="s-card s-mut mt-3.5 p-4">{t.none}</p>
          ) : (
            <ul className="mt-3.5 grid gap-3 lg:grid-cols-2">
              {entries.map(({ activity, image }) => (
                <li key={activity.slug} className="s-card">
                  <Link
                    href={localizedPath(`/activites/${activity.slug}`, locale)}
                    className="s-row"
                  >
                    <Thumb
                      image={image}
                      width={76}
                      height={76}
                      caption={
                        activity.coverIsIllustration
                          ? dict.activities.illustration
                          : undefined
                      }
                      fallback={(p) => (
                        <ActivityTile
                          category={activity.category}
                          hanzi={activity.title.zh}
                          {...p}
                        />
                      )}
                    />
                    <div className="s-i">
                      <div className="s-m">
                        {a.categories[activity.category]}
                      </div>
                      <div className="s-t mt-0.5">{activity.title[locale]}</div>
                      {activity.title.zh && locale !== "zh" ? (
                        <div className="s-m">
                          <span lang="zh-Hans" className="s-hz font-medium">
                            {activity.title.zh}
                          </span>
                        </div>
                      ) : null}
                      <div className="s-m">
                        <span>{activity.district[locale]}</span>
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
          )}
          <div className="mt-5">
            <Pagination
              page={page}
              totalPages={totalPages}
              anchor="activities-results"
              labels={dict.pagination}
            />
          </div>
        </div>
      </div>
    </>
  );
}
