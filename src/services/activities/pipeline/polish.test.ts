import { describe, expect, it } from "vitest";
import {
  cleanWikiText,
  polishTexts,
  sentenceSummary,
  tidySummary,
} from "./polish";

describe("cleanWikiText", () => {
  it("retire les parentheses de transcription", () => {
    expect(
      cleanWikiText(
        "L'observatoire antique de Pékin (chinois simplifié : 北京古观象台 ; chinois traditionnel : 北京古觀象臺) est un observatoire.",
      ),
    ).toBe("L'observatoire antique de Pékin est un observatoire.");
    expect(
      cleanWikiText(
        "Wenshu Monastery (Chinese: 文殊院; pinyin: Wénshū Yuàn) is a temple.",
      ),
    ).toBe("Wenshu Monastery is a temple.");
  });

  it("garde les autres parentheses et la ponctuation francaise", () => {
    expect(cleanWikiText("Un parc (1950) : calme.")).toBe(
      "Un parc (1950) : calme.",
    );
  });

  it("retire une transcription coupee par la troncature", () => {
    expect(
      cleanWikiText(
        "Qianmen is the colloquial name for Zhengyangmen (simplified Chinese:…",
      ),
    ).toBe("Qianmen is the colloquial name for Zhengyangmen…");
  });

  it("retire les marques de direction", () => {
    expect(cleanWikiText("Cathédrale Saint-Ignace\u200e")).toBe(
      "Cathédrale Saint-Ignace",
    );
  });
});

describe("polishTexts", () => {
  it("reprend l'anglais quand le francais n'existe qu'en chinois", () => {
    const out = polishTexts({
      title: { fr: "龙潭公园", en: "Longtan Park", zh: "龙潭公园" },
      tags: [{ fr: "Parc", en: "Park", zh: "公园" }],
      rating: 4.5,
    });
    expect(out.title.fr).toBe("Longtan Park");
    expect(out.tags[0].fr).toBe("Parc");
    expect(out.rating).toBe(4.5);
  });
});

describe("sentenceSummary", () => {
  it("garde des phrases entières sous la limite", () => {
    const text =
      "Le palais d'Été est un palais situé à Pékin. Il a été construit par l'impératrice Cixi à partir de 1886, non loin de l'ancien palais incendié en 1860.";
    expect(sentenceSummary(text, 120)).toBe(
      "Le palais d'Été est un palais situé à Pékin.",
    );
    expect(sentenceSummary(text, 400)).toBe(text);
  });

  it("coupe sur un mot si la première phrase est trop longue", () => {
    const text = "mot ".repeat(80).trim() + ".";
    const out = sentenceSummary(text, 100);
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(101);
  });

  it("reconnaît la ponctuation chinoise", () => {
    const text =
      "颐和园是清朝的皇家园林。" +
      "它位于北京西郊，占地约二百九十公顷，以昆明湖和万寿山为基础。".repeat(3);
    expect(sentenceSummary(text, 40)).toBe("颐和园是清朝的皇家园林。");
  });
});

describe("tidySummary", () => {
  it("remplace un résumé coupé par des phrases de la description", () => {
    const long = {
      fr: "Première phrase assez longue pour compter vraiment ici. Seconde phrase.",
      en: "First sentence.",
      zh: "第一句。",
    };
    const out = tidySummary({
      summary: {
        fr: "Première phrase…",
        en: "First sentence.",
        zh: "第一句。",
      },
      longDescription: long,
    });
    expect(out.summary.fr).toBe(long.fr);
    expect(out.summary.en).toBe("First sentence.");
  });
});
