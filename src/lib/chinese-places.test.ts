import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { CURATED_PLACE_ZH, getChinesePlaces } = await import("./chinese-places");
const { getAllActivities } = await import("@/data/activities");

describe("getChinesePlaces", () => {
  const places = getChinesePlaces();
  const byKey = new Map(places.map((p) => [p.key, p]));

  it("donne un nom en caractères chinois à chaque lieu", () => {
    for (const p of places) expect(p.name, p.key).toMatch(/[\u4e00-\u9fff]/);
  });

  it("nomme le lieu, pas l'activité, pour les activités rédigées à la main", () => {
    expect(byKey.get("activity:temple-of-heaven-morning-rituals")?.name).toBe(
      "天坛公园",
    );
    expect(byKey.has("activity:sichuan-hotpot-night")).toBe(false);
  });

  it("couvre chaque activité rédigée à la main", () => {
    // Une nouvelle activité rédigée doit recevoir son nom de lieu (ou null).
    const curated = getAllActivities()
      .filter((a) => a.source !== "generated")
      .map((a) => a.slug);
    expect(curated.filter((slug) => !(slug in CURATED_PLACE_ZH))).toEqual([]);
  });
});
