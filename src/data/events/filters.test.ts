import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "./types";
import {
  ONGOING_GROUP,
  applyRelaxation,
  emptyEventFilters,
  filterRelaxations,
  filterEntries,
  groupByMonth,
  occurrenceStatus,
  selectOccurrences,
  sortEntries,
} from "./filters";

function ev(
  slug: string,
  citySlug: string,
  occurrences: { start: string; end: string }[],
  extra: Partial<SinoraEvent> = {},
): SinoraEvent {
  const text = { fr: slug, en: slug, zh: slug };
  return {
    slug,
    title: text,
    summary: text,
    category: "festival",
    citySlug,
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "none",
    recommendedStayExtensionDays: 0,
    occurrences,
    popularityScore: 50,
    ...extra,
  };
}

const today = "2027-01-10";
const lanterns = ev(
  "lanternes",
  "xian",
  [
    { start: "2026-02-15", end: "2026-03-10" },
    { start: "2027-02-04", end: "2027-02-28" },
  ],
  {
    category: "lantern",
    popularityScore: 80,
    title: { fr: "Fête des lanternes", en: "Lantern fair", zh: "灯会" },
  },
);
const ice = ev(
  "glace",
  "harbin",
  [{ start: "2027-01-05", end: "2027-02-25" }],
  {
    category: "ice-snow",
    crowd: "dense",
    popularityScore: 95,
  },
);
const fair = ev("foire", "pekin", [{ start: "2027-02-06", end: "2027-02-11" }]);
const canton = ev("canton", "guangzhou", [
  { start: "2027-04-15", end: "2027-05-05" },
  { start: "2027-10-15", end: "2027-11-04" },
]);
const tianjin = ev("mahua", "tianjin", [
  { start: "2027-02-08", end: "2027-02-09" },
]);
const all = [lanterns, ice, fair, canton, tianjin];

const distances: Record<string, number> = {
  "pekin|tianjin": 103,
  "pekin|harbin": 1050,
};
const distanceKm = (a: string, b: string) =>
  distances[`${a}|${b}`] ?? distances[`${b}|${a}`] ?? null;

describe("selectOccurrences", () => {
  it("garde une seule occurrence a venir ou en cours par evenement", () => {
    const entries = selectOccurrences(all, today);
    expect(entries.map((e) => [e.event.slug, e.occurrence.start])).toEqual([
      ["lanternes", "2027-02-04"],
      ["glace", "2027-01-05"],
      ["foire", "2027-02-06"],
      ["canton", "2027-04-15"],
      ["mahua", "2027-02-08"],
    ]);
  });

  it("avec une fenetre, garde toutes les occurrences qui la chevauchent", () => {
    const entries = selectOccurrences(
      [canton, fair],
      today,
      "2027-10-01",
      "2027-12-31",
    );
    expect(entries.map((e) => e.occurrence.start)).toEqual(["2027-10-15"]);
  });

  it("ignore les occurrences terminees meme si la fenetre commence avant", () => {
    const entries = selectOccurrences(
      [lanterns],
      today,
      "2026-01-01",
      "2027-12-31",
    );
    expect(entries.map((e) => e.occurrence.start)).toEqual(["2027-02-04"]);
  });
});

describe("filterEntries", () => {
  const entries = selectOccurrences(all, today);

  it("combine categories et affluence", () => {
    const out = filterEntries(entries, {
      ...emptyEventFilters,
      categories: ["ice-snow", "lantern"],
      crowds: ["dense"],
    });
    expect(out.map((e) => e.event.slug)).toEqual(["glace"]);
  });

  it("filtre par villes, etendu par un rayon", () => {
    const strict = filterEntries(entries, {
      ...emptyEventFilters,
      cities: ["pekin"],
    });
    expect(strict.map((e) => e.event.slug)).toEqual(["foire"]);
    const zone = filterEntries(
      entries,
      { ...emptyEventFilters, cities: ["pekin"], radiusKm: 150 },
      { distanceKm },
    );
    expect(zone.map((e) => e.event.slug)).toEqual(["foire", "mahua"]);
  });

  it("cherche sans tenir compte des accents ni de la casse", () => {
    const out = filterEntries(entries, {
      ...emptyEventFilters,
      query: "FETE des LANTERNES",
    });
    expect(out.map((e) => e.event.slug)).toEqual(["lanternes"]);
  });

  it("trouve une ville par son nom dans chaque langue", () => {
    for (const query of ["beijing", "Pékin", "北京"]) {
      const out = filterEntries(entries, { ...emptyEventFilters, query });
      expect(
        out.map((e) => e.event.slug),
        query,
      ).toEqual(["foire"]);
    }
  });

  it("accepte plusieurs mots dans le desordre", () => {
    const out = filterEntries(entries, {
      ...emptyEventFilters,
      query: "lanternes fete",
    });
    expect(out.map((e) => e.event.slug)).toEqual(["lanternes"]);
  });
});

describe("sortEntries", () => {
  const entries = selectOccurrences([lanterns, ice, fair], today);
  const title = (e: SinoraEvent) => e.title.fr;

  it("trie par date, popularite, nom ou duree", () => {
    expect(
      sortEntries(entries, "date", title).map((e) => e.event.slug),
    ).toEqual(["glace", "lanternes", "foire"]);
    expect(sortEntries(entries, "popularity", title)[0].event.slug).toBe(
      "glace",
    );
    expect(
      sortEntries(entries, "name", title).map((e) => e.event.slug),
    ).toEqual(["lanternes", "foire", "glace"]); // "Fête des lanternes" en premier
    expect(sortEntries(entries, "duration", title)[0].event.slug).toBe("foire");
  });
});

describe("groupByMonth et statut", () => {
  it("regroupe par mois de debut", () => {
    const sorted = sortEntries(
      selectOccurrences(all, today),
      "date",
      (e) => e.slug,
    );
    expect(
      groupByMonth(sorted).map((g) => [g.month, g.entries.length]),
    ).toEqual([
      ["2027-01", 1],
      ["2027-02", 3],
      ["2027-04", 1],
    ]);
  });

  it("situe une occurrence", () => {
    expect(
      occurrenceStatus({ start: "2027-01-05", end: "2027-02-25" }, today),
    ).toEqual({
      kind: "ongoing",
      daysLeft: 46,
    });
    expect(
      occurrenceStatus({ start: "2027-01-12", end: "2027-01-13" }, today),
    ).toEqual({
      kind: "upcoming",
      inDays: 2,
    });
    expect(
      occurrenceStatus({ start: "2027-01-01", end: "2027-01-02" }, today),
    ).toEqual({
      kind: "past",
    });
  });
});

describe("filterRelaxations", () => {
  const radii = [50, 100, 200, 300];

  it("ne propose rien sans filtre", () => {
    expect(filterRelaxations(emptyEventFilters, radii)).toEqual([]);
  });

  it("elargit le rayon puis le mois, avant de retirer des criteres", () => {
    const state = {
      ...emptyEventFilters,
      cities: ["pekin"],
      radiusKm: 50,
      categories: ["sport" as const],
      from: "2027-03-01",
      to: "2027-03-31",
    };
    const kinds = filterRelaxations(state, radii).map((r) => r.kind);
    expect(kinds).toEqual([
      "radius",
      "widen-dates",
      "without-categories",
      "without-cities",
      "without-dates",
    ]);
    expect(filterRelaxations(state, radii)[0]).toEqual({
      kind: "radius",
      radiusKm: 100,
    });
    expect(filterRelaxations(state, radii)[1]).toEqual({
      kind: "widen-dates",
      from: "2027-02-01",
      to: "2027-04-30",
    });
  });

  it("ne propose pas de rayon au-dela du maximum", () => {
    const state = { ...emptyEventFilters, cities: ["pekin"], radiusKm: 300 };
    expect(filterRelaxations(state, radii)[0]?.kind).toBe("without-cities");
  });

  it("retire les villes et leur rayon ensemble", () => {
    const state = { ...emptyEventFilters, cities: ["pekin"], radiusKm: 100 };
    const next = applyRelaxation(state, { kind: "without-cities" });
    expect(next.cities).toEqual([]);
    expect(next.radiusKm).toBeNull();
  });

  it("passe d'une annee a l'autre", () => {
    const state = {
      ...emptyEventFilters,
      from: "2027-12-01",
      to: "2027-12-31",
    };
    expect(filterRelaxations(state, radii)[0]).toEqual({
      kind: "widen-dates",
      from: "2027-11-01",
      to: "2028-01-31",
    });
  });
});

describe("groupByMonth avec la date du jour", () => {
  it("place les evenements deja commences en tete", () => {
    const entries = [
      { occurrence: { start: "2026-01-04", end: "2027-12-27" } },
      { occurrence: { start: "2027-01-03", end: "2027-01-03" } },
      { occurrence: { start: "2027-02-04", end: "2027-02-28" } },
    ];
    const groups = groupByMonth(entries, "2027-01-02");
    expect(groups.map((g) => g.month)).toEqual([
      ONGOING_GROUP,
      "2027-01",
      "2027-02",
    ]);
  });
});
