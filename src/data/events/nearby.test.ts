import { describe, expect, it } from "vitest";
import { upcomingEventsNearCity } from "./index";

const FROM = new Date("2027-01-01T00:00:00Z");

describe("upcomingEventsNearCity", () => {
  it("propose les événements des villes proches, sans la ville elle-même", () => {
    const near = upcomingEventsNearCity("foshan", 300, 365, FROM);
    expect(near.length).toBeGreaterThan(0);
    expect(near.every((e) => e.event.citySlug !== "foshan")).toBe(true);
    expect(near.every((e) => e.distanceKm <= 300)).toBe(true);
    expect(near.some((e) => e.event.citySlug === "guangzhou")).toBe(true);
  });

  it("écarte les fêtes nationales déclinées et les doublons, trie par date", () => {
    const near = upcomingEventsNearCity("suzhou", 300, 365, FROM);
    expect(near.every((e) => !e.event.edition)).toBe(true);
    const slugs = near.map((e) => e.event.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const starts = near.map((e) => e.occurrence.start);
    expect([...starts].sort()).toEqual(starts);
  });

  it("ne renvoie rien pour une ville inconnue", () => {
    expect(upcomingEventsNearCity("atlantide")).toEqual([]);
  });
});
