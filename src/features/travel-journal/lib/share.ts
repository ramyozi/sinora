import { JOURNAL_SCHEMA_VERSION, migrateJournal } from "./migrations";
import type { DailyDay, DailyItem } from "../types/daily";
import type { SavedTrip } from "../types/trip";

// Partage d'un voyage par lien. Le voyage est sérialisé, compressé (deflate)
// puis encodé en base64url, et placé dans le fragment de l'adresse (#...) :
// le navigateur ne l'envoie jamais au serveur. Seuls les étapes, les dates
// et le programme partent ; notes, dépenses, budget et précisions privées
// (numéros de réservation) restent dans le carnet.

/** Au-delà, certains navigateurs et messageries tronquent le lien. */
export const SHARE_MAX_LENGTH = 8000;

export interface SharedTrip {
  trip: SavedTrip;
  days: DailyDay[];
  items: DailyItem[];
}

interface Payload {
  schema: "sinora.trip";
  version: number;
  trip: SavedTrip;
  days: DailyDay[];
  items: DailyItem[];
}

export type ShareError = "invalid" | "future" | "too-long";

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** Voyage allégé : ce qu'un compagnon de route a besoin de voir. */
export function shareableTrip(
  trip: SavedTrip,
  days: DailyDay[],
  items: DailyItem[],
): SharedTrip {
  const dayIds = new Set(days.map((d) => d.id));
  return {
    trip: { ...trip, notes: "", plannedBudgetCNY: null },
    days: days.map((d) => ({ ...d, body: "" })),
    items: items
      .filter((i) => dayIds.has(i.dayId))
      .map((i) => ({ ...i, note: "" })),
  };
}

export async function encodeSharedTrip(shared: SharedTrip): Promise<string> {
  const payload: Payload = {
    schema: "sinora.trip",
    version: JOURNAL_SCHEMA_VERSION,
    ...shared,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return toBase64Url(await pipe(bytes, new CompressionStream("deflate")));
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/** Décode un fragment de lien de partage, avec la même validation que l'import. */
export async function decodeSharedTrip(
  fragment: string,
): Promise<
  { ok: true; shared: SharedTrip } | { ok: false; error: ShareError }
> {
  const text = fragment.replace(/^#/, "").trim();
  if (text.length > SHARE_MAX_LENGTH) return { ok: false, error: "too-long" };
  if (!text || !/^[A-Za-z0-9_-]+$/.test(text))
    return { ok: false, error: "invalid" };
  let payload: Partial<Payload>;
  try {
    const bytes = await pipe(
      fromBase64Url(text),
      new DecompressionStream("deflate"),
    );
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { ok: false, error: "invalid" };
  }
  if (!isObject(payload) || payload.schema !== "sinora.trip")
    return { ok: false, error: "invalid" };
  if (typeof payload.version !== "number")
    return { ok: false, error: "invalid" };
  if (payload.version > JOURNAL_SCHEMA_VERSION)
    return { ok: false, error: "future" };
  if (!isObject(payload.trip) || !Array.isArray(payload.days))
    return { ok: false, error: "invalid" };

  const migrated = migrateJournal(
    {
      trips: [payload.trip],
      days: payload.days,
      dayItems: Array.isArray(payload.items) ? payload.items : [],
    },
    payload.version,
  );
  const trip = migrated.trips?.[0];
  if (
    !trip ||
    typeof trip.id !== "string" ||
    typeof trip.name !== "string" ||
    !Array.isArray(trip.cities) ||
    !trip.cities.every((c) => typeof c === "string") ||
    !isObject(trip.dates)
  )
    return { ok: false, error: "invalid" };
  const days = (migrated.days ?? []).filter(
    (d) =>
      isObject(d) &&
      typeof d.id === "string" &&
      d.tripId === trip.id &&
      typeof d.date === "string",
  );
  const dayIds = new Set(days.map((d) => d.id));
  const items = (migrated.dayItems ?? []).filter(
    (i) => isObject(i) && typeof i.label === "string" && dayIds.has(i.dayId),
  );
  return { ok: true, shared: { trip, days, items } };
}
