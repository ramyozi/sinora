import { describe, expect, it } from "vitest";
import { describedSummary, fallbackSummary, repairGenerated } from "./enrich";

const pekin = { fr: "Pékin", en: "Beijing", zh: "北京" };

describe("textes des activités générées", () => {
  it("met en forme une description Wikidata", () => {
    expect(
      describedSummary({ fr: "temple bouddhiste de Pékin" }, pekin).fr,
    ).toBe("Temple bouddhiste de Pékin.");
  });

  it("remplace le pays par la ville dans une description générique", () => {
    const out = describedSummary(
      { fr: "musée en Chine", en: "museum in China" },
      pekin,
    );
    expect(out.fr).toBe("Musée à Pékin.");
    expect(out.en).toBe("Museum in Beijing.");
  });

  it("ignore une description française en caractères chinois", () => {
    expect(describedSummary({ fr: "北京的寺庙" }, pekin).fr).toBeUndefined();
  });

  it("traduit une sous-catégorie restée en valeur brute", () => {
    const repaired = repairGenerated(
      {
        subCategory: { fr: "city gate", en: "city gate", zh: "city gate" },
        summary: {
          fr: "Qianmen is a gate.",
          en: "Qianmen is a gate.",
          zh: "前门",
        },
      },
      pekin,
    );
    expect(repaired.subCategory.fr).toBe("Porte de ville");
    expect(repaired.summary.fr).toBe(
      fallbackSummary(repaired.subCategory, pekin).fr,
    );
    expect(repaired.summary.en).toBe("Qianmen is a gate.");
  });
});

describe("extraits français qui citent un nom chinois", () => {
  it("restent des textes français", () => {
    expect(
      describedSummary(
        { fr: "grottes bouddhistes de Longmen (龙门石窟) près de Luoyang" },
        pekin,
      ).fr,
    ).toBe("Grottes bouddhistes de Longmen (龙门石窟) près de Luoyang.");
  });

  it("refont le résumé depuis la description longue", () => {
    const long = {
      fr: "Les grottes de Longmen (龙门石窟) se trouvent au sud de Luoyang. Elles abritent des milliers de statues.",
      en: "The Longmen Grottoes are south of Luoyang.",
      zh: "龙门石窟位于洛阳。",
    };
    const repaired = repairGenerated(
      {
        subCategory: { fr: "Site touristique", en: "Attraction", zh: "景点" },
        summary: {
          fr: "Grottes artificielles à Pékin.",
          en: long.en,
          zh: long.zh,
        },
        longDescription: long,
      },
      pekin,
    );
    expect(repaired.summary.fr.startsWith("Les grottes de Longmen")).toBe(true);
  });
});
