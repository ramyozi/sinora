import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "@/data/events/types";
import { eventsForTrip, eventsOnDay, overlapDates } from "./trip-events";

function makeEvent(
  slug: string,
  citySlug: string,
  occurrences: { start: string; end: string }[],
  popularityScore = 50,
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
    popularityScore,
  };
}

const lanterns = makeEvent("lanterns", "xian", [
  { start: "2027-02-04", end: "2027-02-28" },
]);
const fair = makeEvent(
  "fair",
  "pekin",
  [{ start: "2027-02-06", end: "2027-02-11" }],
  90,
);
const far = makeEvent("far", "harbin", [
  { start: "2027-01-05", end: "2027-02-25" },
]);
const past = makeEvent("past", "pekin", [
  { start: "2026-02-17", end: "2026-02-22" },
]);
const all = [lanterns, fair, far, past];

const trip = {
  start: "2027-02-08",
  end: "2027-02-14",
  cities: ["pekin", "xian"],
};
const cityByDate = new Map([
  ["2027-02-08", "pekin"],
  ["2027-02-09", "pekin"],
  ["2027-02-10", "pekin"],
  ["2027-02-11", "xian"],
  ["2027-02-12", "xian"],
  ["2027-02-13", "xian"],
  ["2027-02-14", "xian"],
]);

describe("overlapDates", () => {
  it("retourne les dates communes, bornes incluses", () => {
    expect(
      overlapDates({ start: "2027-02-06", end: "2027-02-09" }, trip),
    ).toEqual(["2027-02-08", "2027-02-09"]);
  });

  it("retourne une liste vide sans chevauchement ou sans dates", () => {
    expect(
      overlapDates({ start: "2027-03-01", end: "2027-03-02" }, trip),
    ).toEqual([]);
    expect(
      overlapDates(
        { start: "2027-02-08", end: "2027-02-09" },
        { start: null, end: null },
      ),
    ).toEqual([]);
  });
});

describe("eventsForTrip", () => {
  it("ignore les occurrences hors du voyage", () => {
    const slugs = eventsForTrip(all, trip, { cityByDate }).map(
      (m) => m.event.slug,
    );
    expect(slugs).not.toContain("past");
  });

  it("classe par adequation : meme jour, autre jour, ailleurs", () => {
    const matches = eventsForTrip(all, trip, { cityByDate });
    expect(matches.map((m) => [m.event.slug, m.fit])).toEqual([
      ["fair", "same-day"],
      ["lanterns", "same-day"],
      ["far", "elsewhere"],
    ]);
    const fairMatch = matches[0];
    expect(fairMatch.presentDates).toEqual([
      "2027-02-08",
      "2027-02-09",
      "2027-02-10",
    ]);
    expect(fairMatch.overlapDates).toHaveLength(4);
  });

  it("classe en autre jour quand on n'est pas dans la ville aux bonnes dates", () => {
    const onlyBeijingEarly = new Map([["2027-02-08", "xian"]]);
    const matches = eventsForTrip([fair], trip, {
      cityByDate: onlyBeijingEarly,
    });
    expect(matches[0].fit).toBe("other-day");
  });

  it("sans programme, une ville de l'itineraire compte comme autre jour", () => {
    expect(eventsForTrip([lanterns], trip)[0].fit).toBe("other-day");
  });
});

describe("eventsOnDay", () => {
  it("filtre par ville et par date", () => {
    expect(eventsOnDay(all, "2027-02-10", "pekin").map((e) => e.slug)).toEqual([
      "fair",
    ]);
    expect(eventsOnDay(all, "2027-02-12", "pekin")).toEqual([]);
  });
});

describe("rayon d'exploration", () => {
  const tianjinFair = makeEvent("tianjin-fair", "tianjin", [
    { start: "2027-02-09", end: "2027-02-12" },
  ]);
  const distances: Record<string, number> = {
    "pekin|tianjin": 103,
    "xian|tianjin": 950,
    "pekin|harbin": 1050,
    "xian|harbin": 1900,
  };
  const distanceKm = (a: string, b: string) =>
    distances[`${a}|${b}`] ?? distances[`${b}|${a}`] ?? null;

  it("classe a proximite un evenement dans le rayon de la ville du jour", () => {
    const [match] = eventsForTrip([tianjinFair], trip, {
      cityByDate,
      radiusKm: 150,
      distanceKm,
    });
    expect(match).toMatchObject({
      fit: "nearby",
      nearbyDates: ["2027-02-09", "2027-02-10"],
      distanceKm: 103,
      fromCitySlug: "pekin",
    });
  });

  it("ignore le rayon quand il est desactive ou trop court", () => {
    expect(
      eventsForTrip([tianjinFair], trip, { cityByDate, distanceKm })[0].fit,
    ).toBe("elsewhere");
    expect(
      eventsForTrip([tianjinFair], trip, {
        cityByDate,
        radiusKm: 50,
        distanceKm,
      })[0].fit,
    ).toBe("elsewhere");
  });

  it("garde la priorite a la ville du jour", () => {
    const matches = eventsForTrip([tianjinFair, fair], trip, {
      cityByDate,
      radiusKm: 150,
      distanceKm,
    });
    expect(matches.map((m) => m.fit)).toEqual(["same-day", "nearby"]);
  });
});
