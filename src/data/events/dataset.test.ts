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

  it("marque les dates estimees uniquement sur des occurrences futures ou recentes", () => {
    for (const e of events) {
      for (const o of e.occurrences) {
        if (o.estimated) expect(o.start >= "2026-01-01", e.slug).toBe(true);
      }
    }
  });

  // Une ville majeure doit toujours avoir quelque chose a proposer, quel que
  // soit le mois du voyage.
  it("ne choisit que des photos Wikimedia Commons en JPEG ou PNG", () => {
    const bad = events
      .filter((e) => e.imageUrl)
      .filter(
        (e) =>
          !/^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^/?#]+\.(jpe?g|png)$/i.test(
            e.imageUrl!,
          ),
      )
      .map((e) => e.slug);
    expect(bad).toEqual([]);
  });

  it("donne à chaque événement un titre Wikipedia explicite", () => {
    const missing = events.filter((e) => !e.wikiTitle).map((e) => e.slug);
    expect(missing).toEqual([]);
  });

  it.each(["pekin", "shanghai"])("couvre chaque mois de 2027 a %s", (city) => {
    const empty: string[] = [];
    for (let m = 1; m <= 12; m++) {
      const month = `2027-${String(m).padStart(2, "0")}`;
      const first = `${month}-01`;
      const last = `${month}-31`;
      const has = events.some(
        (e) =>
          e.citySlug === city &&
          e.occurrences.some((o) => o.start <= last && o.end >= first),
      );
      if (!has) empty.push(month);
    }
    expect(empty).toEqual([]);
  });

  it.each([
    ["chongqing", 12],
    ["chengdu", 11],
    ["tianjin", 10],
    ["xian", 10],
    ["guangzhou", 10],
    ["hong-kong", 10],
    ["guilin", 9],
    ["suzhou", 11],
    ["harbin", 9],
    ["hangzhou", 9],
    ["xiamen", 8],
    ["nanjing", 11],
  ] as const)("couvre assez de mois de 2027 a %s (minimum %i)", (city, min) => {
    let covered = 0;
    for (let m = 1; m <= 12; m++) {
      const month = `2027-${String(m).padStart(2, "0")}`;
      if (
        events.some(
          (e) =>
            e.citySlug === city &&
            e.occurrences.some(
              (o) => o.start <= `${month}-31` && o.end >= `${month}-01`,
            ),
        )
      )
        covered++;
    }
    expect(covered).toBeGreaterThanOrEqual(min);
  });

  it("ne contient que des evenements dates, pas de rendez-vous permanents", () => {
    const tooLong = events.flatMap((e) =>
      e.occurrences
        .filter(
          (o) => Date.parse(o.end) - Date.parse(o.start) > 90 * 86_400_000,
        )
        .map((o) => `${e.slug} ${o.start}`),
    );
    expect(tooLong).toEqual([]);
  });
});
