import type { Activity } from "../../../data/activities/types";
import type { LocalizedText } from "../../../data/cities/types";
import { placeSummary } from "../../../data/activities/summary";
import { outsideMainland } from "../pipeline/gate";
import {
  CHAINS,
  distanceKm,
  findMatch,
  normalizeName,
  slugify,
} from "../voyage/build";
import {
  chineseNameOf,
  osmInfo,
  readableName,
  richness,
  type CityRef,
  type OsmCityData,
  type OsmElement,
} from "./build";

// ============================================================================
// Éléments OpenStreetMap -> lieux de loisirs
// ----------------------------------------------------------------------------
// Karting, parcs aquatiques, luges d'été, tyroliennes, salles d'évasion,
// parcs d'attractions et pistes de ski autour de chaque ville. Les luges et
// les tyroliennes sont souvent en montagne : on cherche plus loin que pour
// les adresses de quartier.
// Données © les contributeurs d'OpenStreetMap, licence ODbL.
// ============================================================================

export type LeisureKind =
  | "karting"
  | "water-park"
  | "toboggan"
  | "zipline"
  | "escape"
  | "theme-park"
  | "ski";

/** Nombre maximal de lieux gardés par ville et par type. */
export const LEISURE_CAPS: Record<LeisureKind, number> = {
  karting: 4,
  "water-park": 3,
  toboggan: 3,
  zipline: 2,
  escape: 4,
  "theme-park": 4,
  ski: 2,
};

const LABEL: Record<LeisureKind, LocalizedText> = {
  karting: { fr: "Karting", en: "Go-karting", zh: "卡丁车" },
  "water-park": { fr: "Parc aquatique", en: "Water park", zh: "水上乐园" },
  toboggan: { fr: "Luge sur rail", en: "Alpine slide", zh: "滑道" },
  zipline: { fr: "Tyrolienne", en: "Zip line", zh: "滑索" },
  escape: { fr: "Salle d'évasion", en: "Escape room", zh: "密室逃脱" },
  "theme-park": {
    fr: "Parc d'attractions",
    en: "Amusement park",
    zh: "游乐园",
  },
  ski: { fr: "Station de ski", en: "Ski area", zh: "滑雪场" },
};

/** Rayon de recherche Overpass autour du centre-ville, en mètres. */
export const LEISURE_RADIUS = 40000;

/** Requête Overpass des lieux de loisirs autour d'un point. */
export function leisureQuery(lat: number, lng: number): string {
  const around = `(around:${LEISURE_RADIUS},${lat},${lng})`;
  return `[out:json][timeout:180];
(
  nwr["sport"="karting"]["name"]${around};
  nwr["leisure"="water_park"]["name"]${around};
  nwr["attraction"="summer_toboggan"]["name"]${around};
  nwr["aerialway"="zip_line"]["name"]${around};
  nwr["leisure"="escape_game"]["name"]${around};
  nwr["tourism"="theme_park"]["name"]${around};
  nwr["landuse"="winter_sports"]["name"]${around};
);
out tags center;`;
}

// Lieux tagués « parc à thème » qui n'en sont pas : quartiers anciens,
// jardins fleuris, fermes, lieux fermés.
const NOT_LEISURE =
  /abandon|historic|cultural district|blocks|garden|manor|village|agricultur|ecology|tricycle|firefighting|big air|wonder tower|^the (waterfront|summit)\b|evergreen resort|街区|庄园|大观园|消防|废弃/i;

// Le nom dit souvent mieux que le tag ce qu'est le lieu.
const BY_NAME: [RegExp, LeisureKind][] = [
  [/water ?park|water ?world|水上乐园|水世界|水公园/i, "water-park"],
  [/kart|卡丁/i, "karting"],
  [/zip ?line|滑索|飞索|飛索/i, "zipline"],
  [/\bski\b|snow (park|world)|滑雪|冰雪/i, "ski"],
];

export function leisureKindOf(
  tags: Record<string, string>,
): LeisureKind | null {
  if (tags.sport === "karting") return "karting";
  if (tags.leisure === "water_park") return "water-park";
  if (tags.attraction === "summer_toboggan") return "toboggan";
  if (tags.aerialway === "zip_line") return "zipline";
  if (tags.leisure === "escape_game") return "escape";
  if (tags.tourism === "theme_park") return "theme-park";
  if (tags.landuse === "winter_sports") return "ski";
  return null;
}

function toActivity(
  el: OsmElement,
  tags: Record<string, string>,
  kind: LeisureKind,
  name: string,
  zh: string,
  city: CityRef,
): Activity {
  const coordinates = {
    lat: el.lat ?? el.center!.lat,
    lng: el.lon ?? el.center!.lon,
  };
  const sub = LABEL[kind];
  const indoor = kind === "escape";
  return {
    slug: `osm-${city.slug}-loisir-${slugify(name)}`,
    source: "generated",
    title: { fr: name, en: name, zh },
    summary: placeSummary(sub, null, coordinates, city),
    citySlug: city.slug,
    district: { ...city.name },
    coordinates,
    category: "thrill",
    subCategory: sub,
    difficulty: "easy",
    budget: kind === "theme-park" || kind === "ski" ? "high" : "moderate",
    duration:
      kind === "theme-park" || kind === "water-park" || kind === "ski"
        ? { minMinutes: 180, maxMinutes: 480 }
        : { minMinutes: 60, maxMinutes: 120 },
    bestTime: indoor ? ["afternoon", "evening"] : ["morning", "afternoon"],
    recommendedSeasons:
      kind === "ski"
        ? ["hiver"]
        : kind === "water-park"
          ? ["ete"]
          : ["printemps", "ete", "automne", "hiver"],
    crowd: "moderate",
    touristLevel: "local",
    localAuthenticity: 75,
    setting: indoor ? "indoor" : "outdoor",
    weatherSensitivity: indoor ? "none" : "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: indoor,
    rating: 0,
    reviewCount: 0,
    editorialScore: Math.min(60, 42 + richness(tags) * 2),
    badges: [],
    osm: osmInfo(el, tags),
  };
}

/** Lieux de loisirs d'une ville à partir des éléments OpenStreetMap. */
export function buildCityLeisure(
  city: CityRef,
  elements: OsmElement[],
  existing: Activity[],
  maxKm = 45,
): OsmCityData {
  type Candidate = {
    el: OsmElement;
    tags: Record<string, string>;
    kind: LeisureKind;
    name: string;
    zh: string;
    score: number;
    km: number;
  };
  const candidates: Candidate[] = [];
  for (const el of elements) {
    const tags = el.tags ?? {};
    const kind = leisureKindOf(tags);
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!kind || lat === undefined || lng === undefined) continue;
    if (tags.disused || tags.abandoned) continue;
    const name = readableName(tags);
    const zh = chineseNameOf(tags);
    if (!name || !zh || CHAINS.test(name)) continue;
    if (NOT_LEISURE.test(`${name} ${zh}`)) continue;
    const named = BY_NAME.find(([re]) => re.test(`${name} ${zh}`))?.[1];
    const point = { lat, lng };
    const km = distanceKm(point, city.coordinates);
    if (km > maxKm || outsideMainland(point)) continue;
    candidates.push({
      el,
      tags,
      kind: named ?? kind,
      name,
      zh,
      score: richness(tags),
      km,
    });
  }
  candidates.sort((a, b) => b.score - a.score || a.km - b.km);

  const added: Activity[] = [];
  const counts = Object.fromEntries(
    Object.keys(LEISURE_CAPS).map((k) => [k, 0]),
  ) as Record<LeisureKind, number>;
  const seen = new Set<string>();
  for (const c of candidates) {
    if (counts[c.kind] >= LEISURE_CAPS[c.kind]) continue;
    const key = normalizeName(c.name);
    if (seen.has(key)) continue;
    const activity = toActivity(c.el, c.tags, c.kind, c.name, c.zh, city);
    // Déjà présent (parc connu de Wikivoyage ou de Wikidata) : on ne double pas.
    const duplicate = findMatch(
      {
        type: "do",
        name: c.name,
        alt: c.zh,
        lat: activity.coordinates.lat,
        lng: activity.coordinates.lng,
        content: "",
        page: "",
      },
      [...existing, ...added],
    );
    if (duplicate) continue;
    if (added.some((a) => a.slug === activity.slug)) continue;
    seen.add(key);
    counts[c.kind]++;
    added.push(activity);
  }
  return { added };
}
