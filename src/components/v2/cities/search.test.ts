import { describe, expect, it } from "vitest";
import { getCityBySlug } from "@/data/cities";
import { matchesCity } from "./search";

const xian = getCityBySlug("xian")!;

describe("matchesCity", () => {
  it("trouve une ville sans accent ni apostrophe", () => {
    expect(matchesCity(xian, "xian")).toBe(true);
    expect(matchesCity(xian, "Xi'an")).toBe(true);
  });

  it("trouve une ville par ses caractères", () => {
    expect(matchesCity(xian, "西安")).toBe(true);
  });

  it("accepte une recherche vide", () => {
    expect(matchesCity(xian, "  ")).toBe(true);
  });

  it("écarte une autre ville", () => {
    expect(matchesCity(xian, "pekin")).toBe(false);
  });
});
