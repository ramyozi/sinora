import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "@/data/events";
import {
  eventsInMonth,
  nextHighlight,
  upcomingHighlights,
  upcomingEventCount,
} from "./home-highlights";

function ev(
  slug: string,
  popularityScore: number,
  start: string,
  end: string,
): SinoraEvent {
  const t = { fr: slug, en: slug, zh: slug };
  return {
    slug,
    title: t,
    summary: t,
    category: "festival",
    citySlug: "pekin",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "none",
    recommendedStayExtensionDays: 0,
    occurrences: [{ start, end }],
    popularityScore,
  };
}

const events = [
  ev("lanternes", 90, "2027-02-06", "2027-02-20"),
  ev("marathon", 50, "2027-01-17", "2027-01-17"),
  ev("bazar", 99, "2026-01-01", "2026-12-31"),
  ev("lointain", 95, "2027-06-01", "2027-06-05"),
];

describe("nextHighlight", () => {
  it("prend le plus populaire dans l'horizon", () => {
    expect(nextHighlight(events, "2027-01-10")?.event.slug).toBe("lanternes");
  });

  it("ignore les evenements trop lointains ou d'une saison entiere", () => {
    expect(nextHighlight(events, "2027-01-10", 10)?.event.slug).toBe(
      "marathon",
    );
  });

  it("renvoie null sans candidat", () => {
    expect(nextHighlight(events, "2028-01-01")).toBeNull();
  });
});

describe("compteurs", () => {
  it("compte les evenements du mois", () => {
    expect(eventsInMonth(events, "2027-02")).toBe(1);
    expect(eventsInMonth(events, "2026-12")).toBe(1);
  });

  it("compte les evenements a venir", () => {
    expect(upcomingEventCount(events, "2027-01-10")).toBe(3);
  });
});

describe("upcomingHighlights", () => {
  it("trie par date et écarte les événements de saison et lointains", () => {
    const slugs = upcomingHighlights(events, "2027-01-10").map(
      (h) => h.event.slug,
    );
    expect(slugs).toEqual(["marathon", "lanternes"]);
  });

  it("garde un événement en cours", () => {
    expect(
      upcomingHighlights(events, "2027-02-10").map((h) => h.event.slug),
    ).toEqual(["lanternes", "lointain"]);
  });

  it("respecte la limite", () => {
    expect(upcomingHighlights(events, "2027-01-10", 1)).toHaveLength(1);
  });
});
