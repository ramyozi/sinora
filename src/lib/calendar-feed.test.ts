import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "@/data/events";
import { buildEventFeed, occurrenceUid } from "./calendar-feed";

const event = (over: Partial<SinoraEvent> = {}): SinoraEvent =>
  ({
    slug: "beijing-lantern",
    citySlug: "pekin",
    category: "lantern",
    title: { fr: "Lanternes, danses; et feux", en: "Lanterns", zh: "灯会" },
    summary: {
      fr: "Une longue description de la fête des lanternes au parc, avec des lanternes de toutes les couleurs et des danses du lion.",
      en: "Lanterns",
      zh: "灯会",
    },
    venue: { fr: "Parc Ditan", en: "Ditan Park", zh: "地坛公园" },
    occurrences: [{ start: "2027-02-20", end: "2027-02-22" }],
    source: "static",
    ...over,
  }) as SinoraEvent;

const feed = (events: SinoraEvent[]) =>
  buildEventFeed({
    name: "Sinora : Pékin",
    events,
    locale: "fr",
    today: "2027-01-10",
    siteUrl: "https://sinora.ramzibenmansour.com",
    cityName: () => "Pékin",
    now: new Date("2027-01-10T08:00:00Z"),
  });

describe("flux d'agenda", () => {
  it("produit un calendrier valide avec des journées entières", () => {
    const ics = feed([event()]);
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART;VALUE=DATE:20270220");
    expect(ics).toContain("DTEND;VALUE=DATE:20270223");
    expect(ics).toContain("REFRESH-INTERVAL;VALUE=DURATION:P1D");
    expect(ics).toContain(
      "URL:https://sinora.ramzibenmansour.com/fr/events/beijing-lantern",
    );
  });

  it("échappe virgules et points-virgules", () => {
    expect(feed([event()])).toContain("SUMMARY:Lanternes\\, danses\\; et feux");
  });

  it("replie les lignes à 75 octets", () => {
    const ics = feed([event()]);
    for (const line of ics.split("\r\n"))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(ics).toMatch(/\r\n [^\r\n]/);
  });

  it("signale une date estimée dans le titre", () => {
    const ics = feed([
      event({
        occurrences: [
          { start: "2027-02-20", end: "2027-02-22", estimated: true },
        ],
      }),
    ]);
    expect(ics).toContain("(date estimée)");
  });

  it("garde le même UID quand une date estimée est confirmée", () => {
    const before = feed([
      event({
        occurrences: [
          { start: "2027-02-18", end: "2027-02-20", estimated: true },
        ],
      }),
    ]);
    const after = feed([event()]);
    const uid = (ics: string) => ics.match(/^UID:(.*)$/m)?.[1];
    expect(uid(before)).toBe("beijing-lantern-2027@sinora.ramzibenmansour.com");
    expect(uid(after)).toBe(uid(before));
  });

  it("distingue deux occurrences la même année", () => {
    const starts = ["2027-03-01", "2027-09-01"];
    expect(occurrenceUid("x", starts, "2027-03-01")).toBe(
      "x-2027@sinora.ramzibenmansour.com",
    );
    expect(occurrenceUid("x", starts, "2027-09-01")).toBe(
      "x-2027-2@sinora.ramzibenmansour.com",
    );
  });

  it("ne garde que les douze prochains mois", () => {
    const ics = feed([
      event({
        occurrences: [
          { start: "2026-12-01", end: "2026-12-03" },
          { start: "2027-02-20", end: "2027-02-22" },
          { start: "2028-03-01", end: "2028-03-02" },
        ],
      }),
    ]);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  });
});
