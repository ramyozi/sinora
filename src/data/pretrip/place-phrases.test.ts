import { describe, expect, it } from "vitest";
import { activities } from "@/data/activities";
import { phrasesForPlace } from "./place-phrases";

describe("phrases utiles d'un lieu", () => {
  it("propose trois ou quatre phrases existantes pour chaque lieu", () => {
    for (const category of new Set(activities.map((a) => a.category))) {
      const list = phrasesForPlace(category);
      expect(list.length, category).toBeGreaterThanOrEqual(3);
      expect(list.length, category).toBeLessThanOrEqual(4);
    }
  });

  it("donne les phrases de restauration pour un restaurant", () => {
    const list = phrasesForPlace("food");
    expect(list.every((p) => p.category === "restauration")).toBe(true);
  });
});
