import { describe, expect, it } from "vitest";
import { clampPage, pageSlice, pageWindow } from "./pagination";

describe("pagination", () => {
  it("borne le numéro de page", () => {
    expect(clampPage(null, 5)).toBe(1);
    expect(clampPage("abc", 5)).toBe(1);
    expect(clampPage("0", 5)).toBe(1);
    expect(clampPage("3", 5)).toBe(3);
    expect(clampPage("12", 5)).toBe(5);
    expect(clampPage("2", 0)).toBe(1);
  });

  it("propose une fenêtre de pages avec des trous", () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(1, 12)).toEqual([1, 2, 3, 4, "…", 12]);
    expect(pageWindow(6, 12)).toEqual([1, "…", 5, 6, 7, "…", 12]);
    expect(pageWindow(12, 12)).toEqual([1, "…", 9, 10, 11, 12]);
  });

  it("découpe la page demandée", () => {
    const items = Array.from({ length: 30 }, (_, i) => i);
    expect(pageSlice(items, 2, 12)).toEqual(items.slice(12, 24));
    expect(pageSlice(items, 3, 12)).toHaveLength(6);
  });
});
