import { describe, expect, it } from "vitest";
import { getAllCities } from "@/data/cities";
import { events, festivalEditions, getAllEvents } from "./index";
import { FESTIVALS, buildFestivalEditions, editionSlug } from "./festivals";
import { filterEntries, selectOccurrences } from "./filters";
import type { EventFilterState } from "./filters";

const noFilter: EventFilterState = {
  query: "",
  cities: [],
  categories: [],
  crowds: [],
  from: null,
  to: null,
  radiusKm: null,
  sort: "date",
};

describe("fêtes déclinées par ville", () => {
  it("suit le calendrier chinois officiel", () => {
    const day = (key: string, year: number) =>
      FESTIVALS.find((f) => f.key === key)!.days[year];
    expect(day("spring-festival", 2027)).toBe("2027-02-06");
    expect(day("spring-festival", 2028)).toBe("2028-01-26");
    expect(day("lantern-festival", 2027)).toBe("2027-02-20");
    expect(day("qingming", 2028)).toBe("2028-04-04");
    expect(day("dragon-boat", 2027)).toBe("2027-06-09");
    expect(day("mid-autumn", 2027)).toBe("2027-09-15");
    expect(day("mid-autumn", 2028)).toBe("2028-10-03");
    expect(day("double-ninth", 2026)).toBe("2026-10-18");
  });

  it("couvre chaque ville avec au moins cinq fêtes", () => {
    for (const city of getAllCities()) {
      const own = festivalEditions.filter((e) => e.citySlug === city.slug);
      expect(own.length, city.slug).toBeGreaterThanOrEqual(5);
    }
  });

  it("garde des slugs uniques dans tout le catalogue", () => {
    const slugs = getAllEvents({ editions: true }).map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("remplace le nom de la ville dans les trois langues", () => {
    for (const e of festivalEditions) {
      for (const text of [e.title, e.summary]) {
        expect(`${text.fr}${text.en}${text.zh}`).not.toContain("{city}");
        expect(text.fr).not.toContain("\u2014");
      }
    }
  });

  it("ne double pas un événement de la ville le même jour", () => {
    const city = getAllCities().find((c) => c.slug === "lanzhou")!;
    const own = {
      ...events[0]!,
      slug: "defile-test",
      citySlug: "lanzhou",
      occurrences: [{ start: "2027-02-05", end: "2027-02-07" }],
    };
    const built = buildFestivalEditions([city], [own]);
    const spring = built.find(
      (e) => e.slug === editionSlug("spring-festival", "lanzhou"),
    )!;
    expect(spring.occurrences.some((o) => o.start.startsWith("2027"))).toBe(
      false,
    );
    expect(spring.occurrences.length).toBe(2);
  });

  it("reste hors de la vue nationale et n'apparaît que pour la ville choisie", () => {
    const entries = selectOccurrences(
      getAllEvents({ editions: true }),
      "2027-01-01",
    );
    const national = filterEntries(entries, noFilter);
    expect(national.some((x) => x.event.edition)).toBe(false);
    const lanzhou = filterEntries(entries, {
      ...noFilter,
      cities: ["lanzhou"],
    });
    expect(lanzhou.some((x) => x.event.edition)).toBe(true);
    const nearby = filterEntries(
      entries,
      { ...noFilter, cities: ["lanzhou"], radiusKm: 2000 },
      { distanceKm: () => 10 },
    );
    expect(
      nearby.every((x) => !x.event.edition || x.event.citySlug === "lanzhou"),
    ).toBe(true);
  });
});
