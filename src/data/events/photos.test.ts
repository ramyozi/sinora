import { describe, expect, it } from "vitest";
import { events } from "./index";
import photos from "./photos.json";

describe("photos relues des événements", () => {
  it("ne vise que des événements existants", () => {
    const slugs = new Set(events.map((e) => e.slug));
    for (const slug of Object.keys(photos))
      expect(slugs.has(slug), slug).toBe(true);
  });

  it("donne une photo créditée à chaque événement visé", () => {
    for (const slug of Object.keys(photos)) {
      const e = events.find((x) => x.slug === slug)!;
      expect(e.imageUrl, slug).toMatch(/Special:FilePath\//);
      expect(e.imageCredit, slug).toBeTruthy();
    }
  });
});
