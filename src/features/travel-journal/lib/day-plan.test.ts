import { describe, expect, it } from "vitest";
import {
  MAX_TRIP_DAYS,
  addDays,
  isIsoDate,
  allocateStayDays,
  daysBetweenInclusive,
  normalizeStops,
  planDays,
} from "./day-plan";

const stays: Record<string, [number, number]> = {
  pekin: [3, 5],
  xian: [2, 3],
  chengdu: [2, 4],
  shanghai: [3, 4],
};
const stayFor = (slug: string): [number, number] => stays[slug] ?? [2, 3];

describe("normalizeStops", () => {
  it("retire les doublons consecutifs", () => {
    expect(normalizeStops(["pekin", "pekin", "xian"])).toEqual({
      stops: ["pekin", "xian"],
      loop: false,
    });
  });

  it("detecte une boucle et retire la ville de retour", () => {
    expect(normalizeStops(["pekin", "xian", "chengdu", "pekin"])).toEqual({
      stops: ["pekin", "xian", "chengdu"],
      loop: true,
    });
  });

  it("traite un aller-retour comme une boucle, pas une ville seule repetee", () => {
    expect(normalizeStops(["pekin", "xian", "pekin"]).loop).toBe(true);
    expect(normalizeStops(["pekin", "pekin"])).toEqual({
      stops: ["pekin"],
      loop: false,
    });
  });
});

describe("allocateStayDays", () => {
  it("respecte exactement la duree totale", () => {
    for (const total of [3, 7, 10, 14, 21, 30]) {
      const alloc = allocateStayDays(
        [stays.pekin, stays.xian, stays.chengdu],
        total,
      );
      expect(alloc.reduce((s, a) => s + a, 0)).toBe(total);
      expect(alloc.every((a) => a >= 1)).toBe(true);
    }
  });

  it("donne plus de jours aux villes au sejour conseille plus long", () => {
    const [pekin, xian] = allocateStayDays([stays.pekin, stays.xian], 10);
    expect(pekin).toBeGreaterThan(xian);
  });

  it("laisse les dernieres etapes sans jour quand il y a plus de villes que de jours", () => {
    expect(
      allocateStayDays([stays.pekin, stays.xian, stays.chengdu], 2),
    ).toEqual([1, 1, 0]);
  });

  it("gere les cas vides", () => {
    expect(allocateStayDays([], 5)).toEqual([]);
    expect(allocateStayDays([stays.pekin], 0)).toEqual([0]);
  });
});

describe("dates", () => {
  it("additionne les jours en passant les fins de mois", () => {
    expect(addDays("2027-02-27", 2)).toBe("2027-03-01");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
  });

  it("compte les jours inclusivement", () => {
    expect(daysBetweenInclusive("2027-04-01", "2027-04-10")).toBe(10);
    expect(daysBetweenInclusive("2027-04-10", "2027-04-01")).toBeNull();
  });
});

describe("planDays", () => {
  it("retourne un plan vide sans dates", () => {
    expect(
      planDays(["pekin"], stayFor, { start: null, end: null }).days,
    ).toEqual([]);
  });

  it("produit un jour par date et marque les jours de trajet", () => {
    const plan = planDays(["pekin", "xian", "shanghai"], stayFor, {
      start: "2027-04-01",
      end: "2027-04-12",
    });
    expect(plan.days).toHaveLength(12);
    expect(plan.days[0]).toMatchObject({
      date: "2027-04-01",
      citySlug: "pekin",
      travelFrom: null,
    });
    expect(plan.days[11].date).toBe("2027-04-12");

    const transfers = plan.days.filter((d) => d.travelFrom);
    expect(transfers.map((d) => [d.travelFrom, d.citySlug])).toEqual([
      ["pekin", "xian"],
      ["xian", "shanghai"],
    ]);
    // Les villes apparaissent en blocs contigus, dans l'ordre.
    const order = plan.days
      .map((d) => d.citySlug)
      .filter((c, i, a) => c !== a[i - 1]);
    expect(order).toEqual(["pekin", "xian", "shanghai"]);
  });

  it("reserve le dernier jour au retour en mode boucle", () => {
    const plan = planDays(["pekin", "xian", "chengdu", "pekin"], stayFor, {
      start: "2027-04-01",
      end: "2027-04-10",
    });
    const last = plan.days[plan.days.length - 1];
    expect(plan.days).toHaveLength(10);
    expect(last).toMatchObject({
      citySlug: "pekin",
      isReturn: true,
      travelFrom: "chengdu",
    });
  });

  it("signale les villes qui ne tiennent pas dans la duree", () => {
    const plan = planDays(["pekin", "xian", "chengdu"], stayFor, {
      start: "2027-04-01",
      end: "2027-04-02",
    });
    expect(plan.days).toHaveLength(2);
    expect(plan.unplaced).toEqual(["chengdu"]);
  });
});

describe("bornes", () => {
  it("refuse de generer un voyage plus long que la duree maximale", () => {
    const plan = planDays(["pekin"], stayFor, {
      start: "2027-01-01",
      end: "2029-12-31",
    });
    expect(plan).toMatchObject({ days: [], tooLong: true });
    const ok = planDays(["pekin"], stayFor, {
      start: "2027-01-01",
      end: addDays("2027-01-01", MAX_TRIP_DAYS - 1),
    });
    expect(ok.days).toHaveLength(MAX_TRIP_DAYS);
  });

  it("valide les dates ISO", () => {
    expect(isIsoDate("2027-02-28")).toBe(true);
    expect(isIsoDate("2027-02-30")).toBe(false);
    expect(isIsoDate("abc")).toBe(false);
    expect(isIsoDate(null)).toBe(false);
  });
});
