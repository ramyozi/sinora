import { describe, expect, it } from "vitest";
import { activities } from "./index";
import { fuzzyMatch } from "./filters";

describe("fuzzyMatch", () => {
  const beijing = activities.find((a) => a.citySlug === "pekin")!;

  it("trouve une activite par le nom de sa ville dans chaque langue", () => {
    for (const query of ["beijing", "pekin", "Pékin", "北京"]) {
      expect(fuzzyMatch(beijing, query), query).toBe(true);
    }
  });

  it("ne rattache pas une activite a une autre ville", () => {
    expect(fuzzyMatch(beijing, "chongqing")).toBe(false);
  });
});
