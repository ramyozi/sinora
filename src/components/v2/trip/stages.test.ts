import { describe, expect, it } from "vitest";
import { tripStages } from "./stages";

describe("tripStages", () => {
  it("regroupe les jours consécutifs d'une même ville", () => {
    const stages = tripStages(
      [
        { date: "2027-04-03", citySlug: "xian" },
        { date: "2027-04-01", citySlug: "pekin" },
        { date: "2027-04-02", citySlug: "pekin" },
        { date: "2027-04-04", citySlug: "pekin" },
      ],
      ["pekin", "xian"],
    );
    expect(stages).toEqual([
      { slug: "pekin", start: "2027-04-01", end: "2027-04-02", days: 2 },
      { slug: "xian", start: "2027-04-03", end: "2027-04-03", days: 1 },
      { slug: "pekin", start: "2027-04-04", end: "2027-04-04", days: 1 },
    ]);
  });

  it("ignore les jours sans ville", () => {
    const stages = tripStages(
      [
        { date: "2027-04-01", citySlug: null },
        { date: "2027-04-02", citySlug: "pekin" },
      ],
      [],
    );
    expect(stages).toEqual([
      { slug: "pekin", start: "2027-04-02", end: "2027-04-02", days: 1 },
    ]);
  });

  it("reprend l'itinéraire quand le voyage n'a pas de programme", () => {
    expect(tripStages([], ["pekin", "xian"])).toEqual([
      { slug: "pekin", start: null, end: null, days: 0 },
      { slug: "xian", start: null, end: null, days: 0 },
    ]);
  });
});
