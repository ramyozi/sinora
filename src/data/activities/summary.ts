import type { LocalizedText } from "../cities/types";
import type { Activity } from "./types";

// ============================================================================
// Résumés génériques plus utiles
// ----------------------------------------------------------------------------
// Sans article Wikipédia en français ou en chinois, le pipeline ne peut écrire
// que « Musée à Pékin. ». On y ajoute ce que l'on sait sûrement du lieu : sa
// distance et sa direction depuis le centre-ville, utiles pour organiser une
// journée. Le résumé anglais, tiré du texte d'origine, ne change pas.
// ============================================================================

interface CityRef {
  name: LocalizedText;
  coordinates: { lat: number; lng: number };
}

/** En deçà, le lieu est « en plein centre ». */
const CENTRAL_KM = 1.5;
/** Résumé jugé générique en dessous de cette longueur. */
const GENERIC_MAX = 60;

const DIRECTIONS_FR = [
  "nord",
  "nord-est",
  "est",
  "sud-est",
  "sud",
  "sud-ouest",
  "ouest",
  "nord-ouest",
];
const DIRECTIONS_ZH = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];

function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Direction de `to` vue depuis `from`, en huit secteurs (0 = nord). */
export function sector(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180;
  const y = Math.sin((to.lng - from.lng) * rad) * Math.cos(to.lat * rad);
  const x =
    Math.cos(from.lat * rad) * Math.sin(to.lat * rad) -
    Math.sin(from.lat * rad) *
      Math.cos(to.lat * rad) *
      Math.cos((to.lng - from.lng) * rad);
  const bearing = (Math.atan2(y, x) / rad + 360) % 360;
  return Math.round(bearing / 45) % 8;
}

/** « de Pékin », « d'Urumqi ». */
function ofCity(name: string): string {
  return /^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(name) ? `d'${name}` : `de ${name}`;
}

/** « au nord », « à l'est » (élision devant voyelle). */
function towards(direction: string): string {
  return /^[aeiou]/.test(direction) ? `à l'${direction}` : `au ${direction}`;
}

function roundKm(km: number): number {
  return km < 10 ? Math.round(km) : Math.round(km / 5) * 5;
}

const DIRECTIONS_EN = [
  "north",
  "northeast",
  "east",
  "southeast",
  "south",
  "southwest",
  "west",
  "northwest",
];

/**
 * Résumé « type + position » dans les trois langues, par exemple « Café à
 * 3 km au nord du centre de Chengdu. ».
 */
export function placeSummary(
  sub: LocalizedText,
  zone: LocalizedText | null,
  coordinates: { lat: number; lng: number },
  city: CityRef,
): LocalizedText {
  const km = distanceKm(city.coordinates, coordinates);
  const s = sector(city.coordinates, coordinates);
  const rounded = Math.max(2, roundKm(km));
  const central = km < CENTRAL_KM;
  const whereFr = central
    ? `en plein centre ${ofCity(city.name.fr)}`
    : `à ${rounded} km ${towards(DIRECTIONS_FR[s]!)} du centre ${ofCity(city.name.fr)}`;
  const whereEn = central
    ? `in central ${city.name.en}`
    : `${rounded} km ${DIRECTIONS_EN[s]} of central ${city.name.en}`;
  return {
    fr: zone
      ? `${sub.fr} du quartier ${zone.fr}, ${whereFr}.`
      : `${sub.fr} ${whereFr}.`,
    en: zone
      ? `${sub.en} in ${zone.en}, ${whereEn}.`
      : `${sub.en}, ${whereEn}.`,
    zh: central
      ? `位于${city.name.zh}市中心的${sub.zh}。`
      : `位于${city.name.zh}市中心${DIRECTIONS_ZH[s]}约${rounded}公里处的${sub.zh}。`,
  };
}

/** Le résumé français se limite-t-il à « Type à Ville. » ? */
export function isGenericSummary(activity: Activity, city: CityRef): boolean {
  const fr = activity.summary.fr.trim();
  return fr.length < GENERIC_MAX && fr.includes(city.name.fr);
}

/**
 * Résumés français et chinois enrichis de la position du lieu, quand ils sont
 * génériques. Renvoie l'activité telle quelle sinon.
 */
export function withPlaceSummary(activity: Activity, city: CityRef): Activity {
  if (!isGenericSummary(activity, city)) return activity;
  const km = distanceKm(city.coordinates, activity.coordinates);
  const sub = activity.subCategory;
  const zone = activity.district.fr !== city.name.fr ? activity.district : null;
  const s = sector(city.coordinates, activity.coordinates);
  const rounded = Math.max(2, roundKm(km));

  const whereFr =
    km < CENTRAL_KM
      ? `en plein centre ${ofCity(city.name.fr)}`
      : `à ${rounded} km ${towards(DIRECTIONS_FR[s]!)} du centre ${ofCity(city.name.fr)}`;
  const fr = zone
    ? `${sub.fr} du quartier ${zone.fr}, ${whereFr}.`
    : `${sub.fr} ${whereFr}.`;

  // Le chinois n'est remplacé que s'il est lui aussi générique : un extrait
  // de Wikipédia en chinois vaut mieux qu'une position.
  const zhGeneric =
    activity.summary.zh.length < 24 &&
    activity.summary.zh.includes(city.name.zh);
  const zh = !zhGeneric
    ? activity.summary.zh
    : km < CENTRAL_KM
      ? `位于${city.name.zh}市中心的${sub.zh}。`
      : `位于${city.name.zh}市中心${DIRECTIONS_ZH[s]}约${rounded}公里处的${sub.zh}。`;

  return { ...activity, summary: { ...activity.summary, fr, zh } };
}
