import { describe, expect, it } from "vitest";
import type { SavedTrip } from "../types/trip";
import { pickNextTrip } from "./next-trip";

function trip(
  id: string,
  start: string | null,
  end: string | null,
  status: SavedTrip["status"] = "planning",
): SavedTrip {
  return {
    id,
    name: id,
    status,
    cities: [],
    originSlug: null,
    destinationSlug: null,
    style: "comfort",
    profile: "solo",
    diet: [],
    interests: [],
    dates: { start, end },
    plannedBudgetCNY: null,
    pinnedEventSlugs: [],
    exploreRadiusKm: null,
    notes: "",
    createdAt: "",
    updatedAt: "",
  };
}

describe("pickNextTrip", () => {
  const today = "2027-03-10";

  it("prefere le voyage en cours", () => {
    const trips = [
      trip("futur", "2027-03-20", "2027-03-30"),
      trip("encours", "2027-03-05", "2027-03-15"),
    ];
    expect(pickNextTrip(trips, today)?.id).toBe("encours");
  });

  it("sinon prend le depart le plus proche", () => {
    const trips = [
      trip("loin", "2027-08-01", "2027-08-10"),
      trip("proche", "2027-04-01", "2027-04-10"),
    ];
    expect(pickNextTrip(trips, today)?.id).toBe("proche");
  });

  it("ignore les voyages passes, archives, termines ou sans date", () => {
    const trips = [
      trip("passe", "2027-01-01", "2027-01-10"),
      trip("archive", "2027-04-01", "2027-04-10", "archived"),
      trip("termine", "2027-03-01", "2027-03-20", "completed"),
      trip("sansdate", null, null),
    ];
    expect(pickNextTrip(trips, today)).toBeNull();
  });
});
