import { describe, expect, it } from "vitest";
import { activities } from "./index";
import { leisureActivities } from "./dataset/loisirs";

const bySlug = new Map(activities.map((a) => [a.slug, a]));

describe("sensations et loisirs", () => {
  it("range les parcs d'attractions générés dans la catégorie", () => {
    const disney = bySlug.get("gen-shanghai-disneyland-park-4725605");
    expect(disney?.category).toBe("thrill");
    expect(disney?.subCategory.fr).toBe("Parc d'attractions");
  });

  it("laisse les faux amis à leur place", () => {
    expect(bySlug.get("gen-chimelong-safari-park-7264709")?.category).not.toBe(
      "thrill",
    );
    expect(bySlug.get("gen-tianjin-water-park-9109124")?.category).not.toBe(
      "thrill",
    );
  });

  it("garde les fiches écrites à la main dans le catalogue", () => {
    for (const a of leisureActivities) {
      expect(bySlug.get(a.slug)?.category, a.slug).toBe("thrill");
    }
  });

  it("couvre des familles et des voyageurs seuls", () => {
    const thrill = activities.filter((a) => a.category === "thrill");
    expect(thrill.some((a) => a.familyFriendly)).toBe(true);
    expect(thrill.some((a) => a.soloFriendly)).toBe(true);
  });
});
