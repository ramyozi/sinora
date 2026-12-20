import { describe, expect, it } from "vitest";
import {
  diffDays,
  fmt,
  formatIsoDate,
  localTodayIso,
  tripPhase,
} from "./format";

describe("fmt", () => {
  it("remplace les variables connues et laisse les autres", () => {
    expect(fmt("Jour {day} sur {total}", { day: 2, total: 10 })).toBe(
      "Jour 2 sur 10",
    );
    expect(fmt("{a} et {b}", { a: "x" })).toBe("x et {b}");
  });
});

describe("dates", () => {
  it("formate sans glisser d'un jour", () => {
    expect(
      formatIsoDate("2027-02-01", "fr", { day: "numeric", month: "long" }),
    ).toBe("1 février");
    expect(formatIsoDate("pas-une-date", "fr")).toBe("pas-une-date");
  });

  it("donne la date locale du jour", () => {
    expect(localTodayIso(new Date(2027, 0, 9, 23, 30))).toBe("2027-01-09");
  });

  it("calcule l'ecart en jours", () => {
    expect(diffDays("2027-02-27", "2027-03-02")).toBe(3);
  });
});

describe("tripPhase", () => {
  const dates = { start: "2027-04-01", end: "2027-04-10" };

  it("situe un voyage a venir, en cours ou termine", () => {
    expect(tripPhase(dates, "2027-03-20")).toEqual({
      kind: "future",
      daysLeft: 12,
    });
    expect(tripPhase(dates, "2027-04-03")).toEqual({
      kind: "ongoing",
      day: 3,
      total: 10,
    });
    expect(tripPhase(dates, "2027-04-11")).toEqual({ kind: "past" });
  });

  it("gere l'absence de dates", () => {
    expect(tripPhase({ start: null, end: null }, "2027-04-01")).toEqual({
      kind: "undated",
    });
  });
});
