import { describe, expect, it } from "vitest";
import type { OsmElement } from "./build";
import {
  buildCityLeisure,
  LEISURE_CAPS,
  leisureKindOf,
  leisureQuery,
} from "./leisure";

const CITY = {
  slug: "pekin",
  name: { fr: "Pékin", en: "Beijing", zh: "北京" },
  coordinates: { lat: 39.9042, lng: 116.4074 },
};

let nextId = 1;
function el(
  tags: Record<string, string>,
  lat = 39.95,
  lon = 116.45,
): OsmElement {
  return { type: "node", id: nextId++, lat, lon, tags };
}

describe("lieux de loisirs OpenStreetMap", () => {
  it("reconnaît chaque type à ses tags", () => {
    expect(leisureKindOf({ sport: "karting" })).toBe("karting");
    expect(leisureKindOf({ attraction: "summer_toboggan" })).toBe("toboggan");
    expect(leisureKindOf({ leisure: "escape_game" })).toBe("escape");
    expect(leisureKindOf({ amenity: "restaurant" })).toBeNull();
  });

  it("cherche dans un large rayon autour de la ville", () => {
    expect(leisureQuery(39.9, 116.4)).toContain("around:40000,39.9,116.4");
  });

  it("range les lieux en « Sensations et loisirs » avec un nom lisible", () => {
    const { added } = buildCityLeisure(
      CITY,
      [
        el({
          sport: "karting",
          name: "北京卡丁车场",
          "name:en": "Beijing Karting",
        }),
        el({ leisure: "escape_game", name: "密室逃脱" }),
      ],
      [],
    );
    expect(added).toHaveLength(1);
    expect(added[0]!.category).toBe("thrill");
    expect(added[0]!.subCategory.fr).toBe("Karting");
    expect(added[0]!.slug).toBe("osm-pekin-loisir-beijing-karting");
  });

  it("écarte les lieux trop loin et plafonne chaque type", () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      el(
        { sport: "karting", name: `卡丁车${i}`, "name:en": `Kart Club ${i}` },
        39.8 + i * 0.03,
        116.3 + i * 0.03,
      ),
    );
    const far = el(
      { sport: "karting", name: "远方卡丁车", "name:en": "Far Karting" },
      41.5,
      116.4,
    );
    const { added } = buildCityLeisure(CITY, [...many, far], []);
    expect(added).toHaveLength(LEISURE_CAPS.karting);
    expect(added.some((a) => a.title.en === "Far Karting")).toBe(false);
  });

  it("corrige le type d'après le nom et écarte les faux parcs", () => {
    const { added } = buildCityLeisure(
      CITY,
      [
        el({
          tourism: "theme_park",
          name: "欢乐水世界",
          "name:en": "Joy Water Park",
        }),
        el(
          {
            tourism: "theme_park",
            name: "荷花塘历史文化街区",
            "name:en": "Hehuatang Historic District",
          },
          39.99,
          116.5,
        ),
      ],
      [],
    );
    expect(added.map((a) => a.subCategory.fr)).toEqual(["Parc aquatique"]);
  });
});
