import { describe, expect, it } from "vitest";
import { MEDIA_PROXIES, throughSite } from "./media-proxy";

describe("throughSite", () => {
  it("sert les images Wikimedia depuis le site", () => {
    expect(
      throughSite(
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Example.jpg/960px-Example.jpg",
      ),
    ).toBe(
      "/media/wikimedia/wikipedia/commons/thumb/a/a9/Example.jpg/960px-Example.jpg",
    );
  });

  it("sert les tuiles de carte depuis le site", () => {
    expect(throughSite("https://tiles.openfreemap.org/styles/positron")).toBe(
      "/media/map/styles/positron",
    );
  });

  it("laisse les autres URL intactes", () => {
    expect(throughSite("/images/local.png")).toBe("/images/local.png");
    expect(throughSite("https://example.com/a.png")).toBe(
      "https://example.com/a.png",
    );
  });

  it("déclare des préfixes distincts sous /media/", () => {
    const paths = MEDIA_PROXIES.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p).toMatch(/^\/media\/[a-z-]+\/$/);
  });
});

describe("MEDIA_PROXIES", () => {
  it("sert Wikimedia par une route du site, pas par une réécriture", () => {
    for (const origin of [
      "https://upload.wikimedia.org/",
      "https://thumb.wikimedia.org/",
    ]) {
      expect(MEDIA_PROXIES.find((p) => p.origin === origin)?.via).toBe("route");
    }
  });
});
