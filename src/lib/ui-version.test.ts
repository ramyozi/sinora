import { describe, expect, it } from "vitest";
import {
  parseUiCookie,
  parseUiParam,
  safeNextPath,
  uiSwitchHref,
} from "./ui-version";

describe("parseUiCookie", () => {
  it("sert la nouvelle interface par défaut", () => {
    expect(parseUiCookie(undefined)).toBe("v2");
    expect(parseUiCookie("autre")).toBe("v2");
    expect(parseUiCookie("v2")).toBe("v2");
  });

  it("ne sert l'ancienne que sur demande", () => {
    expect(parseUiCookie("v1")).toBe("v1");
  });
});

describe("parseUiParam", () => {
  it("accepte beta, v2, v1 et classic", () => {
    expect(parseUiParam("beta")).toBe("v2");
    expect(parseUiParam("v2")).toBe("v2");
    expect(parseUiParam("v1")).toBe("v1");
    expect(parseUiParam("classic")).toBe("v1");
  });

  it("ignore les autres valeurs", () => {
    expect(parseUiParam(null)).toBeNull();
    expect(parseUiParam("x")).toBeNull();
  });
});

describe("safeNextPath", () => {
  it("garde un chemin interne", () => {
    expect(safeNextPath("/fr/events?city=pekin")).toBe("/fr/events?city=pekin");
  });

  it("refuse une autre origine", () => {
    expect(safeNextPath("//exemple.com")).toBe("/");
    expect(safeNextPath("/\\exemple.com")).toBe("/");
    expect(safeNextPath("https://exemple.com")).toBe("/");
    expect(safeNextPath(null)).toBe("/");
  });
});

describe("uiSwitchHref", () => {
  it("encode le chemin de retour", () => {
    expect(uiSwitchHref("v2", "/fr/destinations")).toBe(
      "/api/ui?v=v2&next=%2Ffr%2Fdestinations",
    );
  });
});
