import { describe, expect, it } from "vitest";
import { buildIcs, escapeText, foldLine, icsFileName } from "./ics";

const now = new Date("2027-01-19T10:00:00Z");

describe("escapeText", () => {
  it("echappe les caracteres reserves", () => {
    expect(escapeText("Train G1; voiture 5, place 12\nQuai 3")).toBe(
      "Train G1\\; voiture 5\\, place 12\\nQuai 3",
    );
  });
});

describe("foldLine", () => {
  it("replie au-dela de 75 octets sans couper un caractere multi-octets", () => {
    const line = `SUMMARY:${"故宫".repeat(30)}`;
    const folded = foldLine(line);
    const parts = folded.split("\r\n ");
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) {
      expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    }
    expect(parts.join("")).toBe(line);
  });

  it("laisse les lignes courtes intactes", () => {
    expect(foldLine("SUMMARY:Jour 1")).toBe("SUMMARY:Jour 1");
  });
});

describe("buildIcs", () => {
  const ics = buildIcs({
    calendarName: "Pékin et alentours",
    now,
    days: [{ date: "2027-02-10", title: "Jour 1 · Pékin" }],
    items: [
      {
        id: "item_1",
        date: "2027-02-10",
        label: "Cité interdite",
        startTime: "09:00",
        endTime: "12:30",
        note: "Réservation, porte Wumen",
        location: "Pékin",
      },
      {
        id: "item_2",
        date: "2027-02-10",
        label: "Dîner",
        startTime: "19:30",
        endTime: null,
        note: "",
        location: "Pékin",
      },
      {
        id: "item_3",
        date: "2027-02-11",
        label: "Excursion à Tianjin",
        startTime: null,
        endTime: null,
        note: "",
        location: "Tianjin",
      },
    ],
    events: [
      {
        id: "spring-festival",
        start: "2027-02-06",
        end: "2027-02-12",
        title: "Nouvel An lunaire",
        location: "Pékin",
      },
    ],
  });
  const lines = ics.split("\r\n");

  it("produit un calendrier complet avec le fuseau de la Chine", () => {
    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(lines).toContain("TZID:Asia/Shanghai");
    expect(lines.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(5);
  });

  it("place les elements horaires dans le fuseau local", () => {
    expect(lines).toContain("DTSTART;TZID=Asia/Shanghai:20270210T090000");
    expect(lines).toContain("DTEND;TZID=Asia/Shanghai:20270210T123000");
    expect(lines).toContain("DESCRIPTION:Réservation\\, porte Wumen");
  });

  it("donne une heure par defaut aux elements sans fin", () => {
    expect(lines).toContain("DTEND;TZID=Asia/Shanghai:20270210T203000");
  });

  it("met les elements sans heure et les evenements sur des journees entieres", () => {
    expect(lines).toContain("DTSTART;VALUE=DATE:20270211");
    expect(lines).toContain("DTEND;VALUE=DATE:20270212");
    expect(lines).toContain("DTSTART;VALUE=DATE:20270206");
    expect(lines).toContain("DTEND;VALUE=DATE:20270213");
  });

  it("horodate et identifie chaque evenement", () => {
    expect(lines).toContain("DTSTAMP:20270119T100000Z");
    expect(lines).toContain("UID:item_1@sinora");
  });
});

describe("icsFileName", () => {
  it("produit un nom de fichier sans accents", () => {
    expect(icsFileName("Pékin et alentours !")).toBe("pekin-et-alentours.ics");
    expect(icsFileName("北京")).toBe("voyage.ics");
  });
});
