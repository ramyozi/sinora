import { describe, expect, it } from "vitest";
import { daysBetween, progressOf, seasonOfDate, shiftDate } from "./lib";

describe("préparation", () => {
  it("donne la saison d'une date", () => {
    expect(seasonOfDate("2027-04-10")).toBe("printemps");
    expect(seasonOfDate("2027-07-01")).toBe("ete");
    expect(seasonOfDate("2027-11-30")).toBe("automne");
    expect(seasonOfDate("2027-12-01")).toBe("hiver");
    expect(seasonOfDate("2027-02-28")).toBe("hiver");
  });

  it("calcule la progression", () => {
    expect(progressOf(["a", "b", "c"], { a: true, c: true })).toEqual({
      done: 2,
      total: 3,
      percent: 67,
    });
    expect(progressOf([], {})).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it("décale et compte les jours", () => {
    expect(shiftDate("2027-03-01", -30)).toBe("2027-01-30");
    expect(daysBetween("2027-01-30", "2027-03-01")).toBe(30);
  });
});
