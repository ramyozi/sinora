import { describe, expect, it } from "vitest";
import { activeSeason, SEASONS, seasonsOfYear } from "./season-theme";

/** Luminance relative WCAG d'une couleur #rrggbb. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastWithWhite(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

describe("activeSeason", () => {
  it("affiche le Nouvel An deux semaines avant", () => {
    expect(activeSeason("2027-01-23")?.def.key).toBe("nouvelan");
    expect(activeSeason("2027-01-23")?.daysUntil).toBe(14);
  });

  it("donne la priorité aux lanternes pendant leur semaine", () => {
    expect(activeSeason("2027-02-18")?.def.key).toBe("lanternes");
    expect(activeSeason("2027-02-20")?.daysUntil).toBe(0);
  });

  it("préfère la Mi-automne à la Semaine d'or quand elles se croisent", () => {
    expect(activeSeason("2028-10-02")?.def.key).toBe("miautomne");
    expect(activeSeason("2027-10-04")?.def.key).toBe("semainedor");
  });

  it("couvre le solstice jusqu'au début de janvier", () => {
    expect(activeSeason("2027-01-04")?.def.key).toBe("dongzhi");
  });

  it("ne change rien hors des fêtes", () => {
    expect(activeSeason("2027-07-15")).toBeNull();
    expect(activeSeason("2027-11-15")).toBeNull();
  });
});

describe("SEASONS", () => {
  it("a des dates pour 2026 à 2028", () => {
    for (const s of SEASONS) {
      expect(Object.keys(s.days)).toEqual(["2026", "2027", "2028"]);
    }
  });

  it("garde un texte blanc lisible sur chaque bandeau (AA)", () => {
    for (const s of SEASONS) {
      const stops = s.background.match(/#[0-9a-f]{6}/g) ?? [];
      expect(stops.length).toBeGreaterThan(0);
      for (const stop of stops) {
        expect(contrastWithWhite(stop)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("range les fêtes de l'année dans l'ordre", () => {
    expect(seasonsOfYear(2027).map((s) => s.key)).toEqual([
      "nouvelan",
      "lanternes",
      "qingming",
      "duanwu",
      "qixi",
      "miautomne",
      "semainedor",
      "dongzhi",
    ]);
  });
});
