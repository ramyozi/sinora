import { describe, expect, it } from "vitest";
import { getAllCities } from "./index";
import { climateOf, monthsBetween, monthsOfSeasons } from "./climate";

describe("climat", () => {
  it("couvre chaque ville avec douze mois cohérents", () => {
    for (const city of getAllCities()) {
      const months = climateOf(city.slug);
      expect(months, city.slug).not.toBeNull();
      for (const m of months!) {
        expect(m.tmax, city.slug).toBeGreaterThanOrEqual(m.tmin);
        expect(m.rain).toBeGreaterThanOrEqual(0);
        expect(m.rainDays).toBeLessThanOrEqual(31);
      }
    }
  });

  it("liste les mois d'un séjour, à cheval sur deux mois ou deux ans", () => {
    expect(monthsBetween("2027-04-25", "2027-05-03")).toEqual([3, 4]);
    expect(monthsBetween("2027-12-28", "2028-01-04")).toEqual([11, 0]);
    expect(monthsBetween("2027-07-01", "2027-07-10")).toEqual([6]);
  });

  it("traduit les saisons en mois", () => {
    expect([...monthsOfSeasons(["hiver"])].sort((a, b) => a - b)).toEqual([
      0, 1, 11,
    ]);
  });
});
