import { describe, expect, it } from "vitest";
import {
  formatSeason,
  groupClose,
  matchesQuery,
  monthRanges,
  nextSeasonStart,
} from "./savoir-faire";

const fr = { allYear: "Toute l'année", monthRange: "{a} à {b}" };

describe("monthRanges", () => {
  it("suit les mois d'une année sur l'autre", () => {
    expect(monthRanges([12, 1, 2])).toEqual([[12, 2]]);
    expect(monthRanges([3, 4, 5, 9, 10, 11])).toEqual([
      [3, 5],
      [9, 11],
    ]);
    expect(monthRanges([8])).toEqual([[8, 8]]);
  });
});

describe("formatSeason", () => {
  it("écrit les plages en toutes lettres", () => {
    expect(formatSeason([3, 4, 5], "fr", fr)).toBe("Mars à mai");
    expect(formatSeason([12, 1, 2], "fr", fr)).toBe("Décembre à février");
    expect(
      formatSeason([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "fr", fr),
    ).toBe("Toute l'année");
    expect(
      formatSeason([3, 4], "en", {
        allYear: "All year",
        monthRange: "{a} to {b}",
      }),
    ).toBe("March to April");
  });
});

describe("matchesQuery", () => {
  it("ignore accents, tons et espaces", () => {
    expect(matchesQuery("Le thé vert Longjing Hangzhou", "the")).toBe(true);
    expect(matchesQuery("Xīhú Lóngjǐng", "longjing")).toBe(true);
    expect(matchesQuery("niúròu miàn", "niurou")).toBe(true);
    expect(matchesQuery("Suzhou broderie", "thé")).toBe(false);
    expect(matchesQuery("anything", "  ")).toBe(true);
  });
});

describe("groupClose", () => {
  it("regroupe les points proches et garde le point choisi en tête", () => {
    const points = [
      { id: "a", x: 0, y: 0 },
      { id: "b", x: 10, y: 10 },
      { id: "c", x: 200, y: 0 },
    ];
    expect(groupClose(points, 40)).toEqual([
      { lead: "a", members: ["a", "b"] },
      { lead: "c", members: ["c"] },
    ]);
    expect(groupClose(points, 40, "b")[0]).toEqual({
      lead: "b",
      members: ["b", "a"],
    });
  });
});

describe("nextSeasonStart", () => {
  it("donne le début de la prochaine saison", () => {
    expect(nextSeasonStart([3, 4, 5], 1)).toBe(3);
    expect(nextSeasonStart([3, 4, 5], 7)).toBe(3);
    expect(nextSeasonStart([3, 4, 5, 9, 10, 11], 6)).toBe(9);
    expect(nextSeasonStart([12, 1, 2], 6)).toBe(12);
    expect(nextSeasonStart([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 6)).toBe(
      null,
    );
  });
});
