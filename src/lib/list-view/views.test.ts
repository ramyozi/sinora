import { describe, expect, it } from "vitest";
import { LIST_VIEWS, pickView, viewCookie } from "./views";

describe("pickView", () => {
  it("prend l'URL avant le cookie", () => {
    expect(pickView("cities", "grid", "compact")).toBe("grid");
  });
  it("retombe sur le cookie quand l'URL est vide ou invalide", () => {
    expect(pickView("events", undefined, "calendar")).toBe("calendar");
    expect(pickView("events", "map", "compact")).toBe("compact");
  });
  it("refuse un affichage qui n'existe pas pour cette liste", () => {
    expect(pickView("events", "map", "map")).toBe("list");
    expect(pickView("cities", "calendar", undefined)).toBe("map");
    expect(pickView("activities", "calendar", undefined)).toBe("list");
  });
  it("propose quatre affichages par liste, la liste d'abord", () => {
    for (const views of Object.values(LIST_VIEWS)) {
      expect(views).toHaveLength(4);
      expect(views[0]).toBe("list");
    }
  });
  it("ouvre les villes sur la carte, le reste en liste", () => {
    expect(pickView("cities", undefined, undefined)).toBe("map");
    expect(pickView("events", undefined, undefined)).toBe("list");
    expect(pickView("activities", undefined, undefined)).toBe("list");
  });
  it("nomme un cookie par liste", () => {
    expect(viewCookie("activities")).toBe("sinora-view-activities");
  });
});
