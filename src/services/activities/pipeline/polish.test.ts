import { describe, expect, it } from "vitest";
import { cleanWikiText, polishTexts } from "./polish";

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
