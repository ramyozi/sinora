import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "@/data/events";
import { calendarMonths } from "./calendar";

const ev = (slug: string) => ({ slug }) as SinoraEvent;
const entry = (slug: string, start: string, end = start) => ({
  event: ev(slug),
  occurrence: { start, end },
});

describe("calendarMonths", () => {
  it("commence la grille un lundi et la termine un dimanche", () => {
    // 1er mars 2027 : un lundi ; 1er avril 2027 : un jeudi.
    const [mars, avril] = calendarMonths(
      [entry("a", "2027-03-10"), entry("b", "2027-04-02")],
      "2027-03-01",
    );
    expect(mars.cells[0]?.date).toBe("2027-03-01");
    expect(mars.cells.length % 7).toBe(0);
    expect(avril.cells.slice(0, 3)).toEqual([null, null, null]);
    expect(avril.cells[3]?.date).toBe("2027-04-01");
  });

  it("place un événement déjà commencé à aujourd'hui", () => {
    const [m] = calendarMonths(
      [entry("long", "2027-02-20", "2027-03-15")],
      "2027-03-05",
    );
    expect(m.month).toBe("2027-03");
    const day = m.cells.find((c) => c?.date === "2027-03-05");
    expect(day?.items.map((i) => i.event.slug)).toEqual(["long"]);
  });

  it("ne garde que les mois qui ont des événements, dans l'ordre", () => {
    const months = calendarMonths(
      [
        entry("c", "2027-08-01"),
        entry("a", "2027-05-01"),
        entry("b", "2027-05-20"),
      ],
      "2027-01-01",
    ).map((m) => [m.month, m.entries.map((e) => e.event.slug)]);
    expect(months).toEqual([
      ["2027-05", ["a", "b"]],
      ["2027-08", ["c"]],
    ]);
  });
});
