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

  it("ajoute la fête du jour, sauf si le visiteur l'a coupée", () => {
    const nouvelAn = "2027-02-06";
    expect(modeSegment(modeFromCookies({}, nouvelAn))).toBe("v2-nouvelan");
    expect(modeSegment(modeFromCookies({ theme: "dark" }, nouvelAn))).toBe(
      "v2-nouvelan-sombre",
    );
    expect(modeSegment(modeFromCookies({ season: "off" }, nouvelAn))).toBe(
      "v2-calme",
    );
    expect(modeSegment(modeFromCookies({ ui: "v1" }, nouvelAn))).toBe("v1");
    expect(modeSegment(modeFromCookies({}, "2027-07-01"))).toBe("v2");
    expect(parseModeSegment("v2-nouvelan-clair")).toEqual({
      ui: "v2",
      seasonOff: false,
      season: "nouvelan",
      theme: "light",
    });
  });

  it("relit chaque segment possible et refuse le reste", () => {
    // v1 : 3 thèmes ; v2 : (sans fête, calme, 8 fêtes) x 3 thèmes.
    expect(MODE_SEGMENTS).toHaveLength(33);
    for (const s of MODE_SEGMENTS) {
      expect(modeSegment(parseModeSegment(s)!)).toBe(s);
    }
    for (const bad of [
      "fr",
      "v3",
      "v1-calme",
      "v1-nouvelan",
      "v2-calme-nouvelan",
      "v2-sombre-calme",
      "",
    ]) {
      expect(parseModeSegment(bad), bad).toBeNull();
    }
  });
});
