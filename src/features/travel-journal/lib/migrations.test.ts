import { afterEach, describe, expect, it, vi } from "vitest";
import { JOURNAL_FIXTURES } from "./migrations.fixtures";
import { JOURNAL_SCHEMA_VERSION, migrateJournal } from "./migrations";
import { parseJournalExport } from "./serialization";

const versions = Array.from(
  { length: JOURNAL_SCHEMA_VERSION },
  (_, i) => i + 1,
);

// Forme attendue de l'état courant, quelle que soit la version d'origine.
function expectCurrentShape(state: ReturnType<typeof migrateJournal>) {
  expect(state.trips).toHaveLength(1);
  expect(state.trips![0]).toMatchObject({
    id: "trip-1",
    name: "Pékin et Xi'an",
    cities: ["pekin", "xian"],
    pinnedEventSlugs: ["xian-qinglong-cherry-blossom"],
  });
  expect(state.trips![0]).toHaveProperty("exploreRadiusKm");
  expect(state.days![0]).toMatchObject({ id: "day-1", date: "2027-04-01" });
  expect(state.days![0]).toHaveProperty("citySlug");
  expect(state.days![0]).toHaveProperty("travelFrom");
  expect(state.dayItems![0]).toMatchObject({
    id: "item-1",
    label: "Cité interdite",
    startTime: "09:30",
  });
  for (const key of ["endTime", "note", "ref"]) {
    expect(state.dayItems![0]).toHaveProperty(key);
  }
  expect(state.notes).toHaveLength(1);
  expect(state.expenses).toHaveLength(1);
  expect(state.categoryBudgets).toEqual({ transport: 2000 });
  expect(state.activeTripId).toBe("trip-1");
}

describe("instantanés du carnet par version", () => {
  it("existe pour chaque version du schéma", () => {
    for (const v of versions)
      expect(JOURNAL_FIXTURES[v], `v${v}`).toBeDefined();
  });

  it.each(versions)(
    "migre un carnet v%i vers la version courante sans perte",
    (v) => {
      expectCurrentShape(migrateJournal(JOURNAL_FIXTURES[v], v));
    },
  );

  it.each(versions)("importe une sauvegarde v%i", (v) => {
    const raw = JSON.stringify({
      schema: "sinora.journal",
      version: v,
      exportedAt: "2027-02-01T10:00:00.000Z",
      data: JOURNAL_FIXTURES[v],
    });
    const parsed = parseJournalExport(raw);
    expect(parsed?.version).toBe(JOURNAL_SCHEMA_VERSION);
    expectCurrentShape(parsed!.data);
  });

  it("conserve les valeurs déjà présentes", () => {
    const fromV2 = migrateJournal(JOURNAL_FIXTURES[2], 2);
    expect(fromV2.dayItems![0]).toMatchObject({
      endTime: "12:00",
      note: "Billets réservés",
      ref: { kind: "activity", slug: "forbidden-city-imperial-walk" },
    });
    const v3 = migrateJournal(JOURNAL_FIXTURES[3], 3);
    expect(v3.trips![0].exploreRadiusKm).toBe(80);
  });
});

describe("réhydratation depuis le navigateur", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it.each(versions)(
    "recharge un carnet v%i enregistré dans localStorage",
    async (v) => {
      const store = new Map<string, string>();
      vi.stubGlobal("localStorage", {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, value: string) => void store.set(k, value),
        removeItem: (k: string) => void store.delete(k),
      });
      store.set(
        "sinora.journal.v1",
        JSON.stringify({ state: JOURNAL_FIXTURES[v], version: v }),
      );
      vi.resetModules();
      const { useJournalStore } = await import("../store/journal-store");
      await useJournalStore.persist.rehydrate();
      expectCurrentShape(useJournalStore.getState());
      // Le carnet est réécrit dans la version courante.
      const saved = JSON.parse(store.get("sinora.journal.v1")!);
      expect(saved.version).toBe(JOURNAL_SCHEMA_VERSION);
    },
  );
});
