import { describe, expect, it } from "vitest";
import type { Activity } from "../../../data/activities/types";
import {
  buildCityOsm,
  CAPS,
  chineseNameOf,
  readableName,
  richness,
  type OsmElement,
} from "./build";

const CITY = {
  slug: "chengdu",
  name: { fr: "Chengdu", en: "Chengdu", zh: "成都" },
  coordinates: { lat: 30.6586, lng: 104.0647 },
};

let nextId = 1;
function el(
  tags: Record<string, string>,
  lat = 30.67,
  lon = 104.07,
): OsmElement {
  return { type: "node", id: nextId++, lat, lon, tags };
}

const noodle = (over: Record<string, string> = {}) =>
  el({
    amenity: "restaurant",
    name: "老妈蹄花",
    "name:en": "Lao Ma Pig Trotter",
    cuisine: "sichuan;noodle",
    opening_hours: "Mo-Su 10:00-22:00",
    ...over,
  });

describe("noms", () => {
  it("prend un nom latin lisible, sinon rien", () => {
    expect(readableName({ name: "老妈蹄花", "name:en": "Lao Ma" })).toBe(
      "Lao Ma",
    );
    expect(
      readableName({ name: "老妈蹄花", "name:zh-Latn-pinyin": "Lǎomā Tíhuā" }),
    ).toBe("Lǎomā Tíhuā");
    expect(readableName({ name: "老妈蹄花" })).toBeUndefined();
    expect(chineseNameOf({ name: "Lao Ma", "name:zh": "老妈蹄花" })).toBe(
      "老妈蹄花",
    );
  });

  it("note la richesse d'une fiche", () => {
    expect(richness({ name: "x" })).toBe(0);
    expect(richness(noodle().tags!)).toBeGreaterThanOrEqual(8);
  });
});

describe("sous-catégorie", () => {
  it("devine la cuisine depuis le nom et fait passer la pizza après", () => {
    const { added } = buildCityOsm(
      CITY,
      [
        el({
          amenity: "restaurant",
          name: "比萨角",
          "name:en": "Pizza Corner",
          cuisine: "pizza",
          opening_hours: "10:00-22:00",
        }),
        el(
          {
            amenity: "restaurant",
            name: "裕德孚老北京涮羊肉",
            "name:en": "Yudefu Mutton",
            opening_hours: "10:00-22:00",
          },
          30.68,
        ),
      ],
      [],
    );
    expect(added.map((a) => a.title.en)).toEqual([
      "Yudefu Mutton",
      "Pizza Corner",
    ]);
    expect(added[0]!.subCategory.fr).toBe("Fondue chinoise");
  });
});

describe("buildCityOsm", () => {
  it("garde une adresse renseignée, avec résumé situé et crédit", () => {
    const { added } = buildCityOsm(CITY, [noodle()], []);
    expect(added).toHaveLength(1);
    const a = added[0]!;
    expect(a.slug).toBe("osm-chengdu-lao-ma-pig-trotter");
    expect(a.title).toEqual({
      fr: "Lao Ma Pig Trotter",
      en: "Lao Ma Pig Trotter",
      zh: "老妈蹄花",
    });
    expect(a.subCategory.fr).toBe("Restaurant sichuanais");
    expect(a.summary.fr).toBe(
      "Restaurant sichuanais en plein centre de Chengdu.",
    );
    expect(a.osm?.url).toMatch(
      /^https:\/\/www\.openstreetmap\.org\/node\/\d+$/,
    );
    expect(a.osm?.hours).toBe("Mo-Su 10:00-22:00");
  });

  it("écarte chaînes, noms illisibles et adresses trop loin", () => {
    const { added } = buildCityOsm(
      CITY,
      [
        noodle({ brand: "Haidilao", name: "海底捞", "name:en": "Haidilao" }),
        el({ amenity: "cafe", name: "星巴克", "name:en": "Starbucks Reserve" }),
        el({ amenity: "restaurant", name: "小面馆" }),
        noodle({ "name:en": "Far Away Noodles" }),
      ].map((e, i) => (i === 3 ? { ...e, lat: 31.5 } : e)),
      [],
    );
    expect(added).toEqual([]);
  });

  it("plafonne par type, les fiches les plus riches d'abord", () => {
    const WORDS = [
      "Panda",
      "Jade",
      "Bamboo",
      "Lotus",
      "Dragon",
      "Silk",
      "Lantern",
      "Willow",
      "Crane",
      "Peony",
      "Tiger",
    ];
    const many = Array.from({ length: CAPS.bar + 3 }, (_, i) =>
      el(
        {
          amenity: "bar",
          name: `酒吧${i}`,
          "name:en": `${WORDS[i]} Tavern`,
          ...(i === CAPS.bar + 2
            ? { opening_hours: "18:00-02:00", website: "https://x.cn" }
            : {}),
        },
        30.66 + i / 100,
      ),
    );
    const { added } = buildCityOsm(CITY, many, []);
    expect(added).toHaveLength(CAPS.bar);
    expect(added[0]!.title.en).toBe(`${WORDS[CAPS.bar + 2]} Tavern`);
  });

  it("ne double pas un lieu déjà présent", () => {
    const known = {
      slug: "wv-chengdu-lao-ma",
      title: { fr: "Lao Ma", en: "Lao Ma Pig Trotter", zh: "老妈蹄花" },
      coordinates: { lat: 30.6701, lng: 104.0701 },
    } as Activity;
    expect(buildCityOsm(CITY, [noodle()], [known]).added).toEqual([]);
  });
});
