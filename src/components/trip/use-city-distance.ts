"use client";

import { useCallback } from "react";
import { haversineKm, placesWithin, type NearbyPlace } from "@/lib/geo";
import type { TripCity } from "./build-plan";

// Distances entre villes du referentiel, a partir de leurs coordonnees.
export function useCityDistance(cityMap: Map<string, TripCity>) {
  const distanceKm = useCallback(
    (a: string, b: string): number | null => {
      const ca = cityMap.get(a);
      const cb = cityMap.get(b);
      if (!ca || !cb) return null;
      return Math.round(haversineKm(ca.coords, cb.coords));
    },
    [cityMap],
  );

  const nearbyCities = useCallback(
    (slug: string, radiusKm: number): NearbyPlace[] => {
      const origin = cityMap.get(slug);
      if (!origin) return [];
      return placesWithin(origin, Array.from(cityMap.values()), radiusKm);
    },
    [cityMap],
  );

  return { distanceKm, nearbyCities };
}
