import { describe, expect, it } from "vitest";
import type { DailyDay, DailyItem } from "../types/daily";
import type { SavedTrip } from "../types/trip";
import {
  SHARE_MAX_LENGTH,
  decodeSharedTrip,
  encodeSharedTrip,
  shareableTrip,
} from "./share";

const CITIES = [
  "pekin",
  "xian",
  "chengdu",
  "chongqing",
  "guilin",
  "yangshuo",
  "guangzhou",
  "shenzhen",
  "hong-kong",
  "xiamen",
  "fuzhou",
  "hangzhou",
  "suzhou",
  "nanjing",
  "shanghai",
];

function trip(): SavedTrip {
  return {
    id: "trip-1",
    name: "Grand tour",
    status: "planning",
    cities: CITIES,
    originSlug: "pekin",
    destinationSlug: "shanghai",
    style: "comfort",
    profile: "solo",
    diet: [],
    interests: [],
    dates: { start: "2027-04-01", end: "2027-04-30" },
    plannedBudgetCNY: 30000,
    pinnedEventSlugs: ["beijing-temple-fair"],
    exploreRadiusKm: null,
    notes: "Code du coffre : 1234",
    createdAt: "2027-01-01T00:00:00Z",
    updatedAt: "2027-01-01T00:00:00Z",
  };
}

function plan(): { days: DailyDay[]; items: DailyItem[] } {
  const days: DailyDay[] = [];
  const items: DailyItem[] = [];
  for (let n = 0; n < 30; n++) {
    const date = `2027-04-${String(n + 1).padStart(2, "0")}`;
    const id = `day-${n}`;
    days.push({
      id,
      tripId: "trip-1",
      date,
      label: `Jour ${n + 1}`,
      citySlug: CITIES[Math.floor(n / 2)],
      travelFrom: n % 2 === 0 && n > 0 ? CITIES[n / 2 - 1] : null,
      body: "Note privée du jour",
      createdAt: "",
      updatedAt: "",
    });
    for (let k = 0; k < 3; k++)
      items.push({
        id: `item-${n}-${k}`,
        dayId: id,
        startTime: `${9 + k * 3}:00`,
        endTime: null,
        label: `Visite ${k + 1} du jour ${n + 1}`,
        kind: "visit",
        citySlug: CITIES[Math.floor(n / 2)],
        note: "Réservation 8XK2",
        ref: { kind: "activity", slug: `gen-lieu-${n}-${k}` },
        order: k,
        createdAt: "",
        updatedAt: "",
      });
  }
  return { days, items };
}

describe("partage d'un voyage", () => {
  it("fait l'aller-retour sans notes ni budget", async () => {
    const { days, items } = plan();
    const code = await encodeSharedTrip(shareableTrip(trip(), days, items));
    const result = await decodeSharedTrip(`#${code}`);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shared.trip.cities).toEqual(CITIES);
    expect(result.shared.trip.notes).toBe("");
    expect(result.shared.trip.plannedBudgetCNY).toBeNull();
    expect(result.shared.days).toHaveLength(30);
    expect(result.shared.days.every((d) => d.body === "")).toBe(true);
    expect(result.shared.items).toHaveLength(90);
    expect(result.shared.items.every((i) => i.note === "")).toBe(true);
  });

  it("tient sous la limite pour 15 étapes avec programme", async () => {
    const { days, items } = plan();
    const code = await encodeSharedTrip(shareableTrip(trip(), days, items));
    expect(code.length).toBeLessThan(SHARE_MAX_LENGTH);
  });

  it("refuse un lien abîmé", async () => {
    const { days, items } = plan();
    const code = await encodeSharedTrip(shareableTrip(trip(), days, items));
    expect(await decodeSharedTrip(code.slice(0, 40))).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(await decodeSharedTrip("#pas un lien")).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(await decodeSharedTrip("")).toEqual({ ok: false, error: "invalid" });
  });

  it("refuse un lien trop long", async () => {
    expect(await decodeSharedTrip("a".repeat(SHARE_MAX_LENGTH + 1))).toEqual({
      ok: false,
      error: "too-long",
    });
  });

  it("signale un lien d'une version future", async () => {
    const json = JSON.stringify({
      schema: "sinora.trip",
      version: 999,
      trip: trip(),
      days: [],
      items: [],
    });
    const stream = new Blob([json])
      .stream()
      .pipeThrough(new CompressionStream("deflate"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const code = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(await decodeSharedTrip(code)).toEqual({
      ok: false,
      error: "future",
    });
  });

  it("refuse des données qui ne sont pas un voyage", async () => {
    const json = JSON.stringify({
      schema: "sinora.trip",
      version: 3,
      trip: { id: 1 },
      days: [],
    });
    const stream = new Blob([json])
      .stream()
      .pipeThrough(new CompressionStream("deflate"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const code = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(await decodeSharedTrip(code)).toEqual({
      ok: false,
      error: "invalid",
    });
  });
});
