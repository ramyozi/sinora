import { describe, expect, it } from "vitest";
import { getCityBySlug } from "@/data/cities";
import { getActivityBySlug } from "@/data/activities";
import { locales } from "@/i18n/config";
import {
  byFamily,
  FAMILIES,
  getAllSavoirFaire,
  getSavoirFaireBySlug,
  getSavoirFaireForCity,
  isInSeason,
} from ".";

const all = getAllSavoirFaire();

describe("savoir-faire", () => {
  it("a des slugs uniques", () => {
    expect(new Set(all.map((s) => s.slug)).size).toBe(all.length);
  });

  it("renvoie à des villes et des lieux qui existent", () => {
    for (const s of all) {
      expect(getCityBySlug(s.citySlug), s.slug).toBeDefined();
      for (const place of s.places) {
        const activity = getActivityBySlug(place);
        expect(activity, `${s.slug} → ${place}`).toBeDefined();
        expect(activity?.citySlug, `${s.slug} → ${place}`).toBe(s.citySlug);
      }
    }
  });

  it("est traduit dans chaque langue", () => {
    for (const s of all) {
      const texts = [
        s.name,
        s.short,
        s.tagline,
        s.gesture,
        s.seasonNote,
        ...s.day.map((d) => d.text),
        ...s.words.map((w) => w.meaning),
        ...s.souvenirs,
      ];
      for (const text of texts) {
        for (const locale of locales) {
          expect(text[locale]?.trim(), `${s.slug} (${locale})`).toBeTruthy();
        }
      }
    }
  });

  it("a des mois, des heures et des familles valides", () => {
    for (const s of all) {
      expect(FAMILIES).toContain(s.family);
      expect(s.months.length).toBeGreaterThan(0);
      for (const m of s.months) expect(m >= 1 && m <= 12).toBe(true);
      const times = s.day.map((d) => d.time);
      expect([...times].sort()).toEqual(times);
      for (const t of times) expect(t).toMatch(/^\d{2}:\d{2}$/);
      expect(s.wikiTitles.length).toBeGreaterThan(0);
    }
  });

  it("n'utilise pas de tiret cadratin", () => {
    expect(JSON.stringify(all)).not.toContain("\u2014");
  });

  it("filtre par famille et par saison", () => {
    expect(byFamily(all, [])).toHaveLength(all.length);
    expect(byFamily(all, ["the"]).every((s) => s.family === "the")).toBe(true);
    const tea = getSavoirFaireBySlug("the-longjing");
    expect(tea && isInSeason(tea, 4)).toBe(true);
    expect(tea && isInSeason(tea, 11)).toBe(false);
    expect(getSavoirFaireForCity("hangzhou").map((s) => s.slug)).toContain(
      "the-longjing",
    );
  });
});
