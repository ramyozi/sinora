import { beforeEach, describe, expect, it } from "vitest";
import { useJournalStore } from "./journal-store";
import { initialJournalState } from "./journal-store.types";
import { itemsOfDay } from "../lib/day-items";
import { migrateJournal } from "../lib/migrations";
import { parseJournalExport } from "../lib/serialization";

const store = useJournalStore;

function seedTrip() {
  return store.getState().saveTrip({
    name: "Printemps 2027",
    cities: ["pekin", "xian"],
    originSlug: "pekin",
    destinationSlug: "xian",
    style: "comfort",
    profile: "solo",
    diet: [],
    interests: [],
    dates: { start: "2027-04-01", end: "2027-04-03" },
    plannedBudgetCNY: null,
    pinnedEventSlugs: [],
    notes: "",
  });
}

function seedPlan(tripId: string) {
  store.getState().applyDayPlan(tripId, [
    {
      date: "2027-04-01",
      label: "Jour 1",
      citySlug: "pekin",
      travelFrom: null,
      items: [],
    },
    {
      date: "2027-04-02",
      label: "Jour 2",
      citySlug: "xian",
      travelFrom: "pekin",
      items: [
        { label: "Train Pekin - Xi'an", kind: "transport", startTime: "08:00" },
      ],
    },
    {
      date: "2027-04-03",
      label: "Jour 3",
      citySlug: "xian",
      travelFrom: null,
      items: [],
    },
  ]);
  return store.getState().days.filter((d) => d.tripId === tripId);
}

beforeEach(() => {
  store.setState({ ...initialJournalState });
});

describe("voyage", () => {
  it("met a jour les dates et le statut", () => {
    const trip = seedTrip();
    store
      .getState()
      .updateTripDates(trip.id, { start: "2027-05-01", end: "2027-05-10" });
    store.getState().setTripStatus(trip.id, "ongoing");
    store.getState().setExploreRadius(trip.id, 200);
    const updated = store.getState().trips[0];
    expect(updated.dates).toEqual({ start: "2027-05-01", end: "2027-05-10" });
    expect(updated.status).toBe("ongoing");
    expect(updated.exploreRadiusKm).toBe(200);
  });

  it("met a jour un voyage existant sans changer son identite", () => {
    const trip = seedTrip();
    store.getState().updateTrip(trip.id, {
      cities: ["pekin", "xian", "chengdu"],
      dates: { start: "2027-05-01", end: "2027-05-12" },
    });
    const updated = store.getState().trips[0];
    expect(updated).toMatchObject({
      id: trip.id,
      name: trip.name,
      cities: ["pekin", "xian", "chengdu"],
    });
    expect(updated.createdAt).toBe(trip.createdAt);
  });

  it("epingle puis desepingle un evenement", () => {
    const trip = seedTrip();
    store.getState().togglePinnedEvent(trip.id, "xian-lantern");
    expect(store.getState().trips[0].pinnedEventSlugs).toEqual([
      "xian-lantern",
    ]);
    store.getState().togglePinnedEvent(trip.id, "xian-lantern");
    expect(store.getState().trips[0].pinnedEventSlugs).toEqual([]);
  });
});

describe("programme jour par jour", () => {
  it("cree les jours et leurs items, puis remplace le programme a la regeneration", () => {
    const trip = seedTrip();
    const days = seedPlan(trip.id);
    expect(days).toHaveLength(3);
    expect(days[1]).toMatchObject({ citySlug: "xian", travelFrom: "pekin" });
    expect(store.getState().dayItems[0]).toMatchObject({
      citySlug: "xian",
      ref: null,
      note: "",
    });

    seedPlan(trip.id);
    expect(store.getState().days).toHaveLength(3);
    expect(store.getState().dayItems).toHaveLength(1);
  });

  it("insere les items par ordre chronologique, sans heure en fin de journee", () => {
    const trip = seedTrip();
    const [, day2] = seedPlan(trip.id);
    const s = store.getState();
    s.addDayItem(day2.id, { label: "Diner", kind: "meal", startTime: "19:30" });
    s.addDayItem(day2.id, { label: "Idee libre", kind: "free" });
    s.addDayItem(day2.id, {
      label: "Arrivee hotel",
      kind: "lodging",
      startTime: "14:00",
    });
    const labels = itemsOfDay(store.getState().dayItems, day2.id).map(
      (i) => i.label,
    );
    expect(labels).toEqual([
      "Train Pekin - Xi'an",
      "Arrivee hotel",
      "Diner",
      "Idee libre",
    ]);
  });

  it("refuse un item sans libelle", () => {
    const trip = seedTrip();
    const [day1] = seedPlan(trip.id);
    expect(
      store.getState().addDayItem(day1.id, { label: "   ", kind: "other" }),
    ).toBeNull();
  });

  it("deplace un item dans la journee et vers un autre jour", () => {
    const trip = seedTrip();
    const [day1, day2] = seedPlan(trip.id);
    const s = store.getState();
    const a = s.addDayItem(day1.id, { label: "A", kind: "visit" })!;
    s.addDayItem(day1.id, { label: "B", kind: "visit" });

    s.moveDayItem(a.id, 1);
    expect(
      itemsOfDay(store.getState().dayItems, day1.id).map((i) => i.label),
    ).toEqual(["B", "A"]);
    s.moveDayItem(a.id, 1);
    expect(
      itemsOfDay(store.getState().dayItems, day1.id).map((i) => i.label),
    ).toEqual(["B", "A"]);

    s.moveItemToDay(a.id, day2.id);
    expect(
      itemsOfDay(store.getState().dayItems, day1.id).map((i) => [
        i.label,
        i.order,
      ]),
    ).toEqual([["B", 0]]);
    const moved = store.getState().dayItems.find((i) => i.id === a.id)!;
    expect(moved).toMatchObject({ dayId: day2.id, citySlug: "xian" });
  });

  it("replace un item quand son heure change", () => {
    const trip = seedTrip();
    const [, day2] = seedPlan(trip.id);
    const s = store.getState();
    const dinner = s.addDayItem(day2.id, {
      label: "Diner",
      kind: "meal",
      startTime: "19:30",
    })!;
    s.updateDayItem(dinner.id, { startTime: "07:00" });
    expect(itemsOfDay(store.getState().dayItems, day2.id)[0].label).toBe(
      "Diner",
    );
  });

  it("supprime le programme avec le voyage", () => {
    const trip = seedTrip();
    seedPlan(trip.id);
    store.getState().removeTrip(trip.id);
    expect(store.getState().days).toEqual([]);
    expect(store.getState().dayItems).toEqual([]);
  });
});

describe("migrations", () => {
  const v1 = {
    trips: [],
    days: [
      {
        id: "d1",
        tripId: "t1",
        date: "2027-04-01",
        label: "J1",
        body: "",
        createdAt: "",
        updatedAt: "",
      },
    ],
    dayItems: [
      {
        id: "i1",
        dayId: "d1",
        startTime: null,
        label: "Visite",
        kind: "visit",
        citySlug: null,
        order: 0,
        createdAt: "",
        updatedAt: "",
      },
    ],
  };

  it("complete les jours et les items sans perte", () => {
    const migrated = migrateJournal(v1, 1);
    expect(migrated.days![0]).toMatchObject({
      id: "d1",
      citySlug: null,
      travelFrom: null,
    });
    expect(migrated.dayItems![0]).toMatchObject({
      label: "Visite",
      endTime: null,
      note: "",
      ref: null,
    });
  });

  it("accepte un snapshot vide ou invalide", () => {
    expect(migrateJournal(null, 0)).toEqual({
      days: [],
      dayItems: [],
      trips: [],
    });
  });

  it("migre un export v1 et refuse un export d'une version future", () => {
    const raw = JSON.stringify({
      schema: "sinora.journal",
      version: 1,
      exportedAt: "",
      data: v1,
    });
    expect(parseJournalExport(raw)?.data.dayItems![0].ref).toBeNull();
    const future = JSON.stringify({
      schema: "sinora.journal",
      version: 99,
      data: {},
    });
    expect(parseJournalExport(future)).toBeNull();
  });

  it("v2 -> v3 : rayon d'exploration desactive par defaut, valeur existante conservee", () => {
    const v2 = {
      trips: [
        { id: "a", name: "A" },
        { id: "b", name: "B", exploreRadiusKm: 100 },
      ],
    };
    const migrated = migrateJournal(v2, 2);
    expect(migrated.trips!.map((t) => t.exploreRadiusKm)).toEqual([null, 100]);
  });
});
