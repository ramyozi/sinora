import { describe, expect, it } from "vitest";
import { climateHints } from "./trip-climate";

const month = (tmin: number, tmax: number, rainDays: number) => ({
  tmin,
  tmax,
  rain: rainDays * 8,
  rainDays,
});

describe("conseils de climat", () => {
  it("signale froid, chaleur et pluie selon les seuils", () => {
    expect(climateHints([month(-8, 2, 2)])).toEqual(["cold"]);
    expect(climateHints([month(26, 34, 14)])).toEqual(["hot", "rainy"]);
    expect(climateHints([month(12, 22, 6)])).toEqual([]);
  });
});
