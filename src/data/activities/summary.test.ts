import { describe, expect, it } from "vitest";
import type { Activity } from "./types";
import { sector, withPlaceSummary } from "./summary";

const BEIJING = {
  name: { fr: "Pékin", en: "Beijing", zh: "北京" },
  coordinates: { lat: 39.9042, lng: 116.4074 },
};
const URUMQI = {
  name: { fr: "Urumqi", en: "Urumqi", zh: "乌鲁木齐" },
  coordinates: { lat: 43.8256, lng: 87.6168 },
};

function activity(over: Partial<Activity> = {}): Activity {
  return {
    slug: "gen-x",
    source: "generated",
    summary: { fr: "Musée à Pékin.", en: "A museum.", zh: "北京的博物馆。" },
    subCategory: { fr: "Musée", en: "Museum", zh: "博物馆" },
    district: { fr: "Pékin", en: "Beijing", zh: "北京" },
    coordinates: { lat: 39.72, lng: 116.4074 },
    ...over,
  } as Activity;
}

describe("withPlaceSummary", () => {
  it("ajoute distance et direction à un résumé générique", () => {
    const a = withPlaceSummary(activity(), BEIJING);
    expect(a.summary.fr).toBe("Musée à 20 km au sud du centre de Pékin.");
    expect(a.summary.zh).toBe("位于北京市中心南约20公里处的博物馆。");
    expect(a.summary.en).toBe("A museum.");
  });

  it("élide devant une voyelle et dit « en plein centre »", () => {
    const west = withPlaceSummary(
      activity({ coordinates: { lat: 39.9042, lng: 116.34 } }),
      BEIJING,
    );
    expect(west.summary.fr).toBe("Musée à 6 km à l'ouest du centre de Pékin.");
    const central = withPlaceSummary(
      activity({
        summary: { fr: "Temple à Urumqi.", en: "", zh: "乌鲁木齐的寺庙。" },
        subCategory: { fr: "Temple", en: "Temple", zh: "寺庙" },
        district: URUMQI.name,
        coordinates: { lat: 43.826, lng: 87.617 },
      }),
      URUMQI,
    );
    expect(central.summary.fr).toBe("Temple en plein centre d'Urumqi.");
  });

  it("garde le quartier quand il diffère de la ville", () => {
    const a = withPlaceSummary(
      activity({
        summary: {
          fr: "Bar à Pékin, quartier Gulou.",
          en: "",
          zh: "北京鼓楼的酒吧。",
        },
        subCategory: { fr: "Bar", en: "Bar", zh: "酒吧" },
        district: { fr: "Gulou", en: "Gulou", zh: "Gulou" },
        coordinates: { lat: 39.94, lng: 116.4 },
      }),
      BEIJING,
    );
    expect(a.summary.fr).toBe(
      "Bar du quartier Gulou, à 4 km au nord du centre de Pékin.",
    );
  });

  it("ne touche ni un vrai résumé ni un résumé chinois tiré de Wikipédia", () => {
    const rich = activity({
      summary: {
        fr: "Ancien palais impérial devenu le plus grand musée de Chine.",
        en: "",
        zh: "中国印刷博物馆，位于北京市大兴区清源街道兴华北路25号。",
      },
    });
    expect(withPlaceSummary(rich, BEIJING)).toBe(rich);
    const mixed = withPlaceSummary(
      activity({ summary: { ...rich.summary, fr: "Musée à Pékin." } }),
      BEIJING,
    );
    expect(mixed.summary.zh).toBe(rich.summary.zh);
  });
});

describe("sector", () => {
  it("donne les huit directions", () => {
    const c = { lat: 0, lng: 0 };
    expect(sector(c, { lat: 1, lng: 0 })).toBe(0);
    expect(sector(c, { lat: 0, lng: 1 })).toBe(2);
    expect(sector(c, { lat: -1, lng: 0 })).toBe(4);
    expect(sector(c, { lat: 1, lng: -1 })).toBe(7);
  });
});
