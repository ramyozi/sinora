import { describe, expect, it } from "vitest";
import { peakWindows, peakWindowsForStay } from "./calendar";

describe("périodes de foule", () => {
  it("annonce la Golden Week de mai pour un voyage du 1er au 5 mai 2027", () => {
    const kinds = peakWindowsForStay("2027-05-01", "2027-05-05").map(
      (p) => p.kind,
    );
    expect(kinds).toEqual(["may-day"]);
  });

  it("compte les bornes comme incluses", () => {
    expect(peakWindowsForStay("2027-04-25", "2027-05-01")).toHaveLength(1);
    expect(peakWindowsForStay("2027-05-05", "2027-05-10")).toHaveLength(1);
    expect(peakWindowsForStay("2027-05-06", "2027-05-10")).toHaveLength(0);
  });

  it("ne répète pas la fête nationale dans la Golden Week", () => {
    const kinds = peakWindowsForStay("2027-09-30", "2027-10-02").map(
      (p) => p.kind,
    );
    expect(kinds).toEqual(["golden-week"]);
  });

  it("place les congés du Nouvel An dans le Chunyun", () => {
    for (const year of [2026, 2027]) {
      const fest = peakWindows.find(
        (p) => p.kind === "spring-festival" && p.year === year,
      )!;
      const chunyun = peakWindows.find(
        (p) => p.kind === "chunyun" && p.year === year,
      )!;
      expect(chunyun.start <= fest.start && fest.end <= chunyun.end).toBe(true);
    }
  });

  it("garde des fenêtres valides", () => {
    for (const p of peakWindows) {
      expect(p.start <= p.end, `${p.kind} ${p.start}`).toBe(true);
      expect(p.year).toBe(Number(p.start.slice(0, 4)));
    }
  });
});
