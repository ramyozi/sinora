import { describe, expect, it } from "vitest";
import { getCityBySlug } from "@/data/cities";
import { tariffsForCity } from "@/data/routes/pricing";
import {
  BUDGET_LINES,
  estimateBudget,
  roomsFor,
  roundBudget,
  toEuros,
} from "./budget-calculator";

const pekin = getCityBySlug("pekin")!;
const hongKong = getCityBySlug("hong-kong")!;

describe("calculateur de budget", () => {
  it("compte une nuit de moins que de jours et une chambre pour deux", () => {
    const solo = estimateBudget({
      city: pekin,
      days: 5,
      tier: "comfort",
      travelers: 1,
      trainTrips: 0,
    });
    expect(solo.lines.lodging).toBe(tariffsForCity(pekin).lodging.comfort * 4);
    const duo = estimateBudget({
      city: pekin,
      days: 5,
      tier: "comfort",
      travelers: 2,
      trainTrips: 0,
    });
    expect(duo.lines.lodging).toBe(solo.lines.lodging);
    expect(duo.perPerson).toBeLessThan(solo.perPerson);
    expect(roomsFor(3)).toBe(2);
  });

  it("additionne toutes les lignes", () => {
    const e = estimateBudget({
      city: pekin,
      days: 7,
      tier: "eco",
      travelers: 2,
      trainTrips: 2,
    });
    const sum = BUDGET_LINES.reduce((s, l) => s + e.lines[l], 0);
    expect(e.total).toBe(sum);
    expect(e.lines.trains).toBe(300 * 2 * 2);
    expect(e.perPersonPerDay).toBeCloseTo(e.total / 2 / 7);
  });

  it("place les gammes dans l'ordre et Hong Kong au-dessus de Pékin", () => {
    const base = { city: pekin, days: 7, travelers: 1, trainTrips: 1 };
    const eco = estimateBudget({ ...base, tier: "eco" }).total;
    const comfort = estimateBudget({ ...base, tier: "comfort" }).total;
    const luxury = estimateBudget({ ...base, tier: "luxury" }).total;
    expect(eco).toBeLessThan(comfort);
    expect(comfort).toBeLessThan(luxury);
    const hk = estimateBudget({ ...base, city: hongKong, tier: "comfort" });
    expect(hk.total).toBeGreaterThan(comfort);
  });

  it("convertit et arrondit", () => {
    expect(toEuros(7242.7)).toBeCloseTo(1000);
    expect(roundBudget(1234)).toBe(1250);
    expect(roundBudget(87)).toBe(90);
  });
});
