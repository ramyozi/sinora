import { describe, expect, it } from "vitest";
import type { Activity } from "./types";
import pools from "./illustrations.json";
import {
  hasOwnPhoto,
  illustrationFor,
  illustrationKey,
  ownPhotosFirst,
} from "./illustrations";

const base = {
  slug: "osm-x-a",
  category: "food",
} as unknown as Activity;
const place = (over: Partial<Activity>): Activity => ({ ...base, ...over });

describe("illustrationKey", () => {
  it("suit la cuisine pour les restaurants et cafés", () => {
    expect(
      illustrationKey(
        place({ osm: { id: "node/1", url: "", cuisine: "chinese;noodles" } }),
      ),
    ).toBe("noodles");
    expect(
      illustrationKey(
        place({ osm: { id: "node/1", url: "", cuisine: "hot_pot" } }),
      ),
    ).toBe("hotpot");
    expect(
      illustrationKey(
        place({
          category: "cafe",
          osm: { id: "node/1", url: "", cuisine: "bubble_tea" },
        }),
      ),
    ).toBe("bubbletea");
  });

  it("retombe sur la catégorie sans cuisine connue", () => {
    expect(illustrationKey(place({}))).toBe("chinese");
    expect(illustrationKey(place({ category: "park" }))).toBe("park");
    expect(
      illustrationKey(
        place({
          category: "museum",
          osm: { id: "n/1", url: "", cuisine: "pizza" },
        }),
      ),
    ).toBe("museum");
  });
});

describe("illustrationFor", () => {
  const pools = {
    noodles: [
      { url: "a", page: "pa" },
      { url: "b", page: "pb" },
    ],
    chinese: [{ url: "c", page: "pc" }],
  };
  it("donne toujours la même photo au même lieu", () => {
    const p = place({ osm: { id: "n/1", url: "", cuisine: "noodles" } });
    expect(illustrationFor(p, pools)).toEqual(illustrationFor(p, pools));
  });
  it("prend la famille de la catégorie si la cuisine n'a pas de photos", () => {
    const p = place({ osm: { id: "n/1", url: "", cuisine: "korean" } });
    expect(illustrationFor(p, pools)).toEqual({ url: "c", page: "pc" });
  });
  it("renvoie null sans aucune photo disponible", () => {
    expect(illustrationFor(place({ category: "park" }), pools)).toBeNull();
  });
});

describe("ownPhotosFirst", () => {
  it("met les lieux photographiés devant sans changer l'ordre du reste", () => {
    const list = [
      place({ slug: "a", coverImageUrl: "x", coverIsIllustration: true }),
      place({ slug: "b", coverWikiTitle: "B" }),
      place({ slug: "c" }),
      place({ slug: "d", coverImageUrl: "y" }),
    ];
    expect(ownPhotosFirst(list).map((a) => a.slug)).toEqual([
      "b",
      "d",
      "a",
      "c",
    ]);
    expect(hasOwnPhoto(list[0])).toBe(false);
  });
});

describe("familles shopping et barbecue", () => {
  it("varie les photos de shopping et de barbecue", () => {
    expect(pools.shopping.length).toBeGreaterThanOrEqual(8);
    expect(pools.barbecue.length).toBeGreaterThanOrEqual(8);
  });

  it("donne des photos différentes à deux barbecues voisins", () => {
    const seen = new Set(
      ["chuanr-a", "chuanr-b", "chuanr-c", "chuanr-d"].map(
        (slug) =>
          illustrationFor(
            place({
              slug,
              osm: { id: `node/${slug}`, url: "", cuisine: "barbecue" },
            }),
          )!.page,
      ),
    );
    expect(seen.size).toBeGreaterThan(1);
  });

  it("illustre un barbecue par un barbecue, pas par la cuisine chinoise", () => {
    const grill = place({
      osm: { id: "node/1", url: "", cuisine: "barbecue;chinese" },
    });
    expect(illustrationKey(grill)).toBe("barbecue");
    const photo = illustrationFor(grill)!;
    expect(pools.barbecue.map((p) => p.page)).toContain(photo.page);
  });
});
