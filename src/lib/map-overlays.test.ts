import { describe, expect, it } from "vitest";
import type { StyleSpecification } from "maplibre-gl";
import { keepOverlays } from "./map-overlays";

const style = (
  sources: string[],
  layers: [id: string, source?: string][],
): StyleSpecification => ({
  version: 8,
  sources: Object.fromEntries(
    sources.map((id) => [
      id,
      { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    ]),
  ),
  layers: layers.map(([id, source]) =>
    source ? { id, type: "line", source } : { id, type: "background" },
  ) as StyleSpecification["layers"],
});

describe("keepOverlays", () => {
  it("garde les sources et couches ajoutées par la page", () => {
    const before = style(
      ["openmaptiles", "route"],
      [["bg"], ["roads", "openmaptiles"], ["route-line", "route"]],
    );
    const next = style(
      ["openmaptiles"],
      [["bg-dark"], ["roads-dark", "openmaptiles"]],
    );
    const merged = keepOverlays(before, next);
    expect(Object.keys(merged.sources)).toEqual(["openmaptiles", "route"]);
    expect(merged.layers.map((l) => l.id)).toEqual([
      "bg-dark",
      "roads-dark",
      "route-line",
    ]);
  });

  it("prend le nouveau style tel quel au premier chargement", () => {
    const next = style(["openmaptiles"], [["bg"]]);
    expect(keepOverlays(undefined, next)).toBe(next);
  });
});
