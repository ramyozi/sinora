import { describe, expect, it } from "vitest";
import { cities } from "@/data/cities";
import { connections } from "./connections";
import { findShortestPath } from "./pathfinding";

// Bornes de vitesse moyenne par mode, attente et transferts compris.
const SPEED: Record<string, [number, number]> = {
  bus: [15, 100],
  train: [30, 200],
  hsr: [60, 350],
  flight: [200, 900],
};

describe("graphe des liaisons", () => {
  const slugs = cities.map((c) => c.slug);

  it("ne cite que des villes du catalogue", () => {
    for (const c of connections) {
      expect(slugs, `${c.from}-${c.to}`).toContain(c.from);
      expect(slugs, `${c.from}-${c.to}`).toContain(c.to);
    }
  });

  it("relie chaque ville à au moins deux autres", () => {
    for (const slug of slugs) {
      const n = connections.filter(
        (c) => c.from === slug || c.to === slug,
      ).length;
      expect(n, slug).toBeGreaterThanOrEqual(2);
    }
  });

  it("ne déclare pas deux fois la même paire", () => {
    const seen = new Set<string>();
    for (const c of connections) {
      const key = [c.from, c.to].sort().join("|");
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
  });

  it("garde des durées cohérentes avec la distance", () => {
    for (const c of connections) {
      const speed = c.distanceKm / c.durationHours;
      const [min, max] = SPEED[c.mode];
      expect(speed, `${c.from}-${c.to}`).toBeGreaterThanOrEqual(min);
      expect(speed, `${c.from}-${c.to}`).toBeLessThanOrEqual(max);
      expect(c.priceCNY[0]).toBeLessThanOrEqual(c.priceCNY[1]);
    }
  });

  it("trouve un trajet entre toute paire de villes", () => {
    for (const a of slugs) {
      for (const b of slugs) {
        if (a === b) continue;
        expect(findShortestPath(a, b), `${a} vers ${b}`).not.toBeNull();
      }
    }
  });
});
