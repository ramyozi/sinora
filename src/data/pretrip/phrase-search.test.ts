import { describe, expect, it } from "vitest";
import { phrases } from "./phrases";
import { matchesPhrase } from "./phrase-search";

const thanks = phrases.find((p) => p.slug === "thanks")!;
const alipay = phrases.find((p) => p.slug === "alipay")!;

describe("recherche de phrases", () => {
  it("trouve par pinyin sans tons ni espaces", () => {
    expect(matchesPhrase(thanks, "xiexie", "fr")).toBe(true);
    expect(matchesPhrase(alipay, "zhifubao", "fr")).toBe(true);
  });

  it("trouve par caractères et par traduction, sans accents", () => {
    expect(matchesPhrase(thanks, "谢", "fr")).toBe(true);
    expect(matchesPhrase(thanks, "merci", "fr")).toBe(true);
    expect(matchesPhrase(thanks, "thank", "en")).toBe(true);
    expect(matchesPhrase(alipay, "puis je payer", "fr")).toBe(true);
    const allergy = phrases.find((p) => p.slug === "peanut-allergy")!;
    expect(matchesPhrase(allergy, "allergie", "fr")).toBe(true);
    expect(matchesPhrase(allergy, "allergy", "en")).toBe(true);
  });

  it("écarte ce qui ne correspond pas et tout garde sans requête", () => {
    expect(matchesPhrase(thanks, "taxi", "fr")).toBe(false);
    expect(matchesPhrase(thanks, "  ", "fr")).toBe(true);
  });

  it("garde des slugs uniques", () => {
    expect(new Set(phrases.map((p) => p.slug)).size).toBe(phrases.length);
  });
});
