"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { CityContextSnapshot } from "@/lib/api/providers/city-context";

// Météo et qualité de l'air des villes choisies, chargées à la demande depuis
// /api/city-context/[slug] et gardées le temps de la visite.
export type CityContextEntry = CityContextSnapshot | "loading" | "error";
type Entry = CityContextEntry;

let entries: Record<string, Entry> = {};
const listeners = new Set<() => void>();

function set(slug: string, entry: Entry) {
  entries = { ...entries, [slug]: entry };
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const EMPTY: Record<string, Entry> = {};

export async function loadCityContext(
  slug: string,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  if (entries[slug] && entries[slug] !== "error") return;
  set(slug, "loading");
  try {
    const res = await fetcher(`/api/city-context/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error(String(res.status));
    set(slug, (await res.json()) as CityContextSnapshot);
  } catch {
    set(slug, "error");
  }
}

/** Contexte des villes demandées ; lance le chargement de celles qui manquent. */
export function useCityContext(slugs: string[]): Record<string, Entry> {
  const key = slugs.join(",");
  useEffect(() => {
    for (const slug of key ? key.split(",") : []) void loadCityContext(slug);
  }, [key]);
  return useSyncExternalStore(
    subscribe,
    () => entries,
    () => EMPTY,
  );
}

/** Réservé aux tests. */
export function resetCityContext() {
  entries = {};
}
