import { describe, expect, it } from "vitest";
import { getAllEvents } from "@/data/events";
import { monthCounts, monthRange } from "./months";

describe("monthRange", () => {
  it("donne le dernier jour du mois, années bissextiles comprises", () => {
    expect(monthRange("2028-02")).toEqual({
      start: "2028-02-01",
      end: "2028-02-29",
    });
    expect(monthRange("2027-12")).toEqual({
      start: "2027-12-01",
      end: "2027-12-31",
    });
  });
});

describe("monthCounts", () => {
  it("compte six mois à partir du mois en cours", () => {
    const counts = monthCounts(getAllEvents(), "2027-09-15", 6);
    expect(counts.map((c) => c.month)).toEqual([
      "2027-09",
      "2027-10",
      "2027-11",
      "2027-12",
      "2028-01",
      "2028-02",
    ]);
    expect(counts.every((c) => c.count >= 0)).toBe(true);
  });

  it("applique le filtre fourni", () => {
    const counts = monthCounts(getAllEvents(), "2027-09-15", 2, () => 0);
    expect(counts.every((c) => c.count === 0)).toBe(true);
  });
});
