import { describe, expect, it } from "vitest";
import { anonymizeUrl } from "./analytics";

describe("adresses envoyées à la mesure d'audience", () => {
  it("retire le fragment d'un voyage partagé", () => {
    expect(
      anonymizeUrl(
        "https://sinora.ramzibenmansour.com/fr/journal/partage#eJxLTEoGAAJNASc",
      ),
    ).toBe("https://sinora.ramzibenmansour.com/fr/journal/partage");
  });

  it("masque l'identifiant d'un voyage du carnet", () => {
    expect(
      anonymizeUrl(
        "https://sinora.ramzibenmansour.com/en/journal/trip-abc123?tab=plan",
      ),
    ).toBe("https://sinora.ramzibenmansour.com/en/journal/[voyage]?tab=plan");
  });

  it("laisse les autres pages telles quelles", () => {
    const url = "https://sinora.ramzibenmansour.com/fr/events?city=xian";
    expect(anonymizeUrl(url)).toBe(url);
  });
});
