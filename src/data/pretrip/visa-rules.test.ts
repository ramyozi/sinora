import { describe, expect, it } from "vitest";
import {
  COUNTRIES,
  OTHER_COUNTRY,
  VISA_FREE_30_COUNTRY_COUNT,
  checkVisa,
} from "./visa-rules";

const base = {
  days: 14,
  purpose: "tourism" as const,
  onwardThirdCountry: false,
};

describe("règles de visa", () => {
  it("liste exactement les 49 pays de l'exemption de 30 jours", () => {
    const visaFree = COUNTRIES.filter((c) => c.group === "visaFree30");
    expect(visaFree).toHaveLength(VISA_FREE_30_COUNTRY_COUNT);
    expect(new Set(COUNTRIES.map((c) => c.code)).size).toBe(COUNTRIES.length);
  });

  it("exempte un Français pour 30 jours de tourisme", () => {
    expect(checkVisa({ ...base, country: "FR", days: 30 })).toEqual({
      kind: "visaFree30",
      until: "2028-12-31",
    });
  });

  it("demande un visa au-delà de 30 jours", () => {
    expect(checkVisa({ ...base, country: "FR", days: 31 })).toMatchObject({
      kind: "visaRequired",
      visaType: "L",
      reason: "tooLong",
    });
  });

  it("demande toujours un visa pour étudier ou travailler", () => {
    expect(
      checkVisa({ ...base, country: "FR", purpose: "study" }),
    ).toMatchObject({
      visaType: "X",
      reason: "purpose",
    });
    expect(
      checkVisa({ ...base, country: "BE", purpose: "work" }),
    ).toMatchObject({
      visaType: "Z",
    });
  });

  it("autorise le transit 240 h vers un pays tiers", () => {
    expect(
      checkVisa({ ...base, country: "US", days: 10, onwardThirdCountry: true }),
    ).toEqual({ kind: "transit240" });
    expect(
      checkVisa({
        ...base,
        country: "US",
        days: 10,
        onwardThirdCountry: false,
      }),
    ).toMatchObject({ kind: "visaRequired", reason: "transitConditions" });
    expect(
      checkVisa({ ...base, country: "US", days: 11, onwardThirdCountry: true }),
    ).toMatchObject({ kind: "visaRequired" });
  });

  it("demande un visa aux nationalités africaines, transit compris", () => {
    for (const country of ["DZ", "MA", "TN"]) {
      expect(
        checkVisa({ ...base, country, days: 5, onwardThirdCountry: true }),
      ).toMatchObject({ kind: "visaRequired", reason: "noExemption" });
    }
  });

  it("renvoie vers les sources pour une autre nationalité", () => {
    expect(checkVisa({ ...base, country: OTHER_COUNTRY })).toEqual({
      kind: "unknown",
    });
  });

  it("choisit le type de visa selon le motif", () => {
    expect(
      checkVisa({ ...base, country: "DZ", purpose: "business" }),
    ).toMatchObject({ visaType: "M" });
    expect(
      checkVisa({ ...base, country: "DZ", purpose: "family" }),
    ).toMatchObject({ visaType: "Q" });
  });
});
