export interface LatLng {
  lat: number;
  lng: number;
}

/** Distance a vol d'oiseau entre deux points, en kilometres (haversine). */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface NearbyPlace {
  slug: string;
  distanceKm: number;
}

/**
 * Lieux situes a moins de `radiusKm` d'un lieu de reference, du plus proche
 * au plus eloigne. Le lieu de reference est exclu.
 */
export function placesWithin(
  origin: { slug: string; coords: LatLng },
  places: { slug: string; coords: LatLng }[],
  radiusKm: number,
): NearbyPlace[] {
  return places
    .filter((p) => p.slug !== origin.slug)
    .map((p) => ({
      slug: p.slug,
      distanceKm: Math.round(haversineKm(origin.coords, p.coords)),
    }))
    .filter((p) => p.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
