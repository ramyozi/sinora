import { describe, expect, it } from "vitest";
import { tripDurationDays } from "./duration";

describe("tripDurationDays", () => {
  it("compte les jours de facon inclusive", () => {
    expect(tripDurationDays({ start: "2027-04-01", end: "2027-04-10" })).toBe(
      10,
    );
  });

  it("retourne 1 pour un aller-retour dans la journee", () => {
    expect(tripDurationDays({ start: "2027-04-01", end: "2027-04-01" })).toBe(
      1,
    );
  });

  it("retourne null si une date manque ou si la fin precede le debut", () => {
    expect(tripDurationDays({ start: null, end: "2027-04-01" })).toBeNull();
    expect(
      tripDurationDays({ start: "2027-04-10", end: "2027-04-01" }),
    ).toBeNull();
  });
});
