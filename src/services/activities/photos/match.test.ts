import { describe, expect, it } from "vitest";
import { isPhotoFile, matchStrength, searchRadius } from "./match";

describe("matchStrength", () => {
  it("retient le nom chinois complet puis son cœur", () => {
    expect(
      matchStrength("File:矮子粉店 门面.jpg", {
        en: "Aizi Noodles",
        zh: "矮子粉店",
      }),
    ).toBe(3);
    expect(
      matchStrength("File:湖南省博物馆外景.jpg", {
        en: "Hunan Museum",
        zh: "湖南省博物馆",
      }),
    ).toBe(3);
    expect(
      matchStrength("File:Changsha 岳麓 2019.jpg", {
        en: "Yuelu Park",
        zh: "岳麓公园",
      }),
    ).toBe(2);
  });

  it("retient le nom latin complet ou tous ses mots distinctifs", () => {
    expect(
      matchStrength("File:Orange Isle Changsha 2020.jpg", {
        en: "Orange Isle",
      }),
    ).toBe(2);
    expect(
      matchStrength(
        "File:Tianxin Pavilion seen from the walls.jpg",
        { en: "Tianxin Ancient Pavilion" },
        ["Changsha"],
      ),
    ).toBe(0);
    expect(
      matchStrength(
        "File:Kaifu Temple main hall in Kaifu.jpg",
        { en: "Kaifu Buddhist Temple" },
        ["Changsha"],
      ),
    ).toBe(0);
    expect(
      matchStrength("File:Juzizhou bridge and Juzizhou Park.jpg", {
        en: "Juzizhou Park Bridge",
      }),
    ).toBe(0);
  });

  it("refuse les photos d'un autre lieu ou trop génériques", () => {
    expect(
      matchStrength("File:Street view in Changsha.jpg", {
        en: "Street Food Market",
        zh: "小吃街",
      }),
    ).toBe(0);
    expect(
      matchStrength("File:Changsha old city park.jpg", {
        en: "City Park",
      }),
    ).toBe(0);
    expect(matchStrength("File:店.jpg", { en: "Shop", zh: "店" })).toBe(0);
  });
});

describe("searchRadius et isPhotoFile", () => {
  it("élargit la recherche pour les sites naturels", () => {
    expect(searchRadius("park")).toBeGreaterThan(searchRadius("monument"));
    expect(searchRadius("monument")).toBeGreaterThan(searchRadius("food"));
  });
  it("garde les photos et écarte les autres fichiers", () => {
    expect(isPhotoFile("File:a.JPG")).toBe(true);
    expect(isPhotoFile("File:map.svg")).toBe(false);
    expect(isPhotoFile("File:doc.pdf")).toBe(false);
  });
});
