import { describe, expect, it } from "vitest";
import { haversineKm, placesWithin } from "./geo";

const pekin = { slug: "pekin", coords: { lat: 39.9042, lng: 116.4074 } };
const tianjin = { slug: "tianjin", coords: { lat: 39.3434, lng: 117.3616 } };
const chengde = { slug: "chengde", coords: { lat: 40.9515, lng: 117.9634 } };
const shanghai = { slug: "shanghai", coords: { lat: 31.2304, lng: 121.4737 } };

describe("haversineKm", () => {
  it("donne une distance realiste entre Pekin et Shanghai", () => {
    const d = haversineKm(pekin.coords, shanghai.coords);
    expect(d).toBeGreaterThan(1050);
    expect(d).toBeLessThan(1100);
  });

  it("vaut zero pour un meme point", () => {
    expect(haversineKm(pekin.coords, pekin.coords)).toBe(0);
  });
});

describe("placesWithin", () => {
  const all = [pekin, tianjin, chengde, shanghai];

  it("liste les lieux dans le rayon, du plus proche au plus loin", () => {
    expect(placesWithin(pekin, all, 200).map((p) => p.slug)).toEqual([
      "tianjin",
      "chengde",
    ]);
  });

  it("exclut le lieu de reference et respecte le rayon", () => {
    expect(placesWithin(pekin, all, 50)).toEqual([]);
    expect(placesWithin(pekin, all, 120).map((p) => p.slug)).toEqual([
      "tianjin",
    ]);
  });
});
