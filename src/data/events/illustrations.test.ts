import { describe, expect, it } from "vitest";
import { events } from "./index";
import themes from "./illustrations.json";
import photos from "./photos.json";
import { EVENT_THEMES, illustrationForEvent } from "./illustrations";

describe("photos d'illustration des événements", () => {
  it("vise des événements existants", () => {
    const slugs = new Set(events.map((e) => e.slug));
    for (const slug of Object.keys(EVENT_THEMES)) expect(slugs).toContain(slug);
  });

  it("donne des photos Commons créditées", () => {
    for (const pool of Object.values(themes)) {
      expect(pool.length).toBeGreaterThan(0);
      for (const p of pool) {
        expect(p.url).toMatch(
          /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\//,
        );
        expect(p.license).not.toBe("");
        expect(p.artist).not.toBe("");
      }
    }
  });

  it("passe après une photo propre et le signale sur la fiche", () => {
    for (const e of events) {
      const theme = illustrationForEvent(e.slug);
      if (!theme) {
        expect(e.imageIllustration).toBeUndefined();
      } else if (e.slug in photos) {
        expect(e.imageIllustration).toBeUndefined();
      } else {
        expect(e.imageUrl).toBe(theme.url);
        expect(e.imageIllustration).toBe(true);
      }
    }
  });

  it("varie la photo entre deux marathons", () => {
    const urls = new Set(
      [
        "beijing-marathon",
        "wuhan-marathon",
        "qingdao-marathon",
        "hefei-marathon",
      ].map((s) => illustrationForEvent(s)!.url),
    );
    expect(urls.size).toBeGreaterThan(1);
  });
});
