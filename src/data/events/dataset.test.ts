import { describe, expect, it } from "vitest";
import { getCitySlugs } from "@/data/cities";
import { EVENT_SLUG_REDIRECTS, getAllEvents } from "./index";

// Garde-fous sur le catalogue d'evenements : structure, references et
// orthographe. Ce test echoue si une entree est ajoutee sans respecter ces
// regles, avant qu'elle n'arrive en production.

const events = getAllEvents();
const ISO = /^\d{4}-\d{2}-\d{2}$/;

// Mots francais courants qu'on ne doit jamais trouver sans leurs accents.
const UNACCENTED =
  /(?<!\p{L})(fete|fetes|annee|ete|theatre|scenes?|activites|ceremonies|celebre|reservez|reservation|demonstrations|degustations|soirees?|hotels?|gateaux?|riviere|premieres|prieres|pekin|imperiale?|geantes?|defiles|specialite|opera|cinema)(?!\p{L})/iu;

describe("catalogue d'evenements", () => {
  it("a des slugs uniques", () => {
    const slugs = events.map((e) => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("rattache chaque evenement a une ville existante", () => {
    const cities = new Set(getCitySlugs());
    expect(
      events.filter((e) => !cities.has(e.citySlug)).map((e) => e.slug),
    ).toEqual([]);
  });

  it("a des occurrences datees et ordonnees", () => {
    for (const e of events) {
      expect(e.occurrences.length, e.slug).toBeGreaterThan(0);
      for (const o of e.occurrences) {
        expect(o.start, e.slug).toMatch(ISO);
        expect(o.end, e.slug).toMatch(ISO);
        expect(o.start <= o.end, `${e.slug} ${o.start}`).toBe(true);
      }
    }
  });

  it("est traduit dans les trois langues", () => {
    for (const e of events) {
      for (const text of [e.title, e.summary]) {
        expect(text.fr && text.en && text.zh, e.slug).toBeTruthy();
      }
    }
  });

  it("n'a pas de texte francais sans accents", () => {
    const offenders = events
      .filter((e) => UNACCENTED.test(`${e.title.fr} ${e.summary.fr}`))
      .map((e) => e.slug);
    expect(offenders).toEqual([]);
  });

  it("redirige les anciens slugs vers des evenements qui existent", () => {
    const slugs = new Set(events.map((e) => e.slug));
    for (const [old, target] of Object.entries(EVENT_SLUG_REDIRECTS)) {
      expect(slugs.has(old), old).toBe(false);
      if (target) expect(slugs.has(target), target).toBe(true);
    }
  });
});
