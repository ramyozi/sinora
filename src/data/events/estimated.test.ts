import { describe, expect, it } from "vitest";
import type { SinoraEvent } from "./types";
import { estimatedToConfirm } from "./estimated";

const event = (slug: string, occurrences: SinoraEvent["occurrences"]) =>
  ({
    slug,
    citySlug: "pekin",
    title: { fr: slug, en: slug, zh: slug },
    occurrences,
  }) as SinoraEvent;

describe("estimatedToConfirm", () => {
  const events = [
    event("proche", [
      { start: "2027-02-01", end: "2027-02-05", estimated: true },
    ]),
    event("confirme", [{ start: "2027-02-01", end: "2027-02-05" }]),
    event("lointain", [
      { start: "2027-12-01", end: "2027-12-05", estimated: true },
    ]),
    event("passe", [
      { start: "2026-10-01", end: "2026-10-05", estimated: true },
    ]),
    event("en-cours", [
      { start: "2027-01-01", end: "2027-03-01", estimated: true },
    ]),
  ];

  it("garde les dates estimées à venir dans l'horizon, triées", () => {
    const list = estimatedToConfirm(events, "2027-01-10", 120);
    expect(list.map((o) => o.slug)).toEqual(["en-cours", "proche"]);
    expect(list[1].inDays).toBe(22);
  });

  it("donne de quoi vérifier : catégorie et source", () => {
    const [first] = estimatedToConfirm(
      [
        {
          ...event("x", [
            { start: "2027-01-20", end: "2027-01-20", estimated: true },
          ]),
          category: "sport",
          source: "community",
        } as SinoraEvent,
      ],
      "2027-01-10",
    );
    expect(first).toMatchObject({ category: "sport", source: "community" });
  });
});
