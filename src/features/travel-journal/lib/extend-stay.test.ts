import { describe, expect, it } from "vitest";
import type { DailyDay } from "../types/daily";
import { extendStay } from "./extend-stay";

const day = (date: string, citySlug: string, label: string): DailyDay => ({
  id: date,
  tripId: "t",
  date,
  label,
  citySlug,
  travelFrom: null,
  body: "",
  createdAt: "",
  updatedAt: "",
});

const label = (n: number) => `Jour ${n}`;
const make = (d: DailyDay) => ({ ...d, id: "new" });

describe("rester un jour de plus", () => {
  const days = [
    day("2027-08-10", "lhassa", "Jour 1"),
    day("2027-08-11", "lhassa", "Jour 2"),
    day("2027-08-12", "chengdu", "Arrivée à Chengdu"),
    day("2027-08-13", "chengdu", "Jour 4"),
  ];

  it("insère le jour et décale la suite", () => {
    const r = extendStay(days, "2027-08-11", label, make)!;
    expect(r.days.map((d) => [d.date, d.citySlug, d.label])).toEqual([
      ["2027-08-10", "lhassa", "Jour 1"],
      ["2027-08-11", "lhassa", "Jour 2"],
      ["2027-08-12", "lhassa", "Jour 3"],
      ["2027-08-13", "chengdu", "Arrivée à Chengdu"],
      ["2027-08-14", "chengdu", "Jour 5"],
    ]);
    expect(r.lastDate).toBe("2027-08-14");
  });

  it("allonge aussi la dernière étape", () => {
    const r = extendStay(days, "2027-08-13", label, make)!;
    expect(r.days).toHaveLength(5);
    expect(r.days[4]).toMatchObject({ date: "2027-08-14", label: "Jour 5" });
  });

  it("ignore une date hors programme", () => {
    expect(extendStay(days, "2027-09-01", label, make)).toBeNull();
  });
});
