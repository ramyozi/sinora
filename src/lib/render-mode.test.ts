import { describe, expect, it } from "vitest";
import {
  DEFAULT_MODE,
  MODE_SEGMENTS,
  modeFromCookies,
  modeSegment,
  parseModeSegment,
} from "./render-mode";

describe("mode d'affichage", () => {
  it("donne la nouvelle interface sans cookie", () => {
    expect(modeSegment(modeFromCookies({}))).toBe("v2");
    expect(modeFromCookies({})).toEqual(DEFAULT_MODE);
  });

  it("traduit les cookies en segment", () => {
    expect(modeSegment(modeFromCookies({ season: "off", theme: "dark" }))).toBe(
      "v2-calme-sombre",
    );
    expect(modeSegment(modeFromCookies({ ui: "v1", theme: "light" }))).toBe(
      "v1-clair",
    );
    // L'habillage des fêtes n'existe pas dans l'ancienne interface.
    expect(modeSegment(modeFromCookies({ ui: "v1", season: "off" }))).toBe(
      "v1",
    );
  });

  it("relit chaque segment possible et refuse le reste", () => {
    expect(MODE_SEGMENTS).toHaveLength(9);
    for (const s of MODE_SEGMENTS) {
      expect(modeSegment(parseModeSegment(s)!)).toBe(s);
    }
    for (const bad of ["fr", "v3", "v1-calme", "v2-sombre-calme", ""]) {
      expect(parseModeSegment(bad), bad).toBeNull();
    }
  });
});
