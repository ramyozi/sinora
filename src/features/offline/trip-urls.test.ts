import { describe, expect, it } from "vitest";
import { pageAssets, tripOfflineUrls } from "./trip-urls";

describe("tripOfflineUrls", () => {
  it("liste le voyage, le carnet, les villes, les événements et les activités, sans doublon", () => {
    const urls = tripOfflineUrls({
      locale: "fr",
      trip: {
        id: "t1",
        cities: ["pekin", "xian"],
        pinnedEventSlugs: ["xian-lantern"],
      },
      cityEventSlugs: ["xian-lantern", "beijing-temple-fair"],
      refs: [
        { kind: "activity", slug: "forbidden-city-imperial-walk" },
        { kind: "event", slug: "beijing-temple-fair" },
      ],
    });
    expect(urls).toEqual([
      "/fr/journal/t1",
      "/fr/journal",
      "/fr/preparer/phrases",
      "/fr/destinations/pekin",
      "/fr/destinations/xian",
      "/fr/events/xian-lantern",
      "/fr/events/beijing-temple-fair",
      "/fr/activites/forbidden-city-imperial-walk",
    ]);
  });
});

describe("pageAssets", () => {
  it("garde les images relayées et les fichiers de l'application", () => {
    const html = `<img src="/media/wikimedia/a.jpg" srcSet="/media/wikimedia/a.jpg 1x, /media/wikimedia/b.jpg 2x">
      <script src="/_next/static/chunks/app.js"></script>
      <link rel="stylesheet" href="/_next/static/css/app.css">
      <a href="/fr/events">x</a><img src="https://example.com/x.png">`;
    expect(pageAssets(html).sort()).toEqual([
      "/_next/static/chunks/app.js",
      "/_next/static/css/app.css",
      "/media/wikimedia/a.jpg",
      "/media/wikimedia/b.jpg",
    ]);
  });
});
