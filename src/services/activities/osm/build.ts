import type {
  Activity,
  ActivityBudget,
  ActivityCategory,
  ActivityOsm,
} from "../../../data/activities/types";
import type { LocalizedText } from "../../../data/cities/types";
import { placeSummary } from "../../../data/activities/summary";
import { outsideMainland } from "../pipeline/gate";
import {
  CHAINS,
  distanceKm,
  findMatch,
  latinName,
  normalizeName,
  slugify,
} from "../voyage/build";

// ============================================================================
// Éléments OpenStreetMap -> adresses de quartier
// ----------------------------------------------------------------------------
// Petits restaurants, cafés, maisons de thé, bars et marchés que les sources
// encyclopédiques ignorent. OpenStreetMap ne donne ni avis ni description :
// on garde les fiches les mieux renseignées (nom lisible, cuisine, horaires,
// site), sans chaînes, et on plafonne le nombre par ville et par type.
// Données © les contributeurs d'OpenStreetMap, licence ODbL.
// ============================================================================

export interface OsmElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export interface CityRef {
  slug: string;
  name: LocalizedText;
  coordinates: { lat: number; lng: number };
}

export interface OsmCityData {
  added: Activity[];
}

type Kind = "food" | "cafe" | "tea" | "bar" | "market";

/** Nombre maximal d'adresses gardées par ville et par type. */
export const CAPS: Record<Kind, number> = {
  food: 20,
  cafe: 6,
  tea: 6,
  bar: 8,
  market: 4,
};

const CJK = /[\u3400-\u9fff]/;

function kindOf(tags: Record<string, string>): Kind | null {
  if (tags.shop === "tea") return "tea";
  if (tags.craft === "brewery") return "bar";
  switch (tags.amenity) {
    case "restaurant":
    case "food_court":
      return "food";
    case "cafe":
    case "ice_cream":
      return /\btea\b/.test(tags.cuisine ?? "") ? "tea" : "cafe";
    case "bar":
    case "pub":
      return "bar";
    case "marketplace":
      return "market";
    default:
      return null;
  }
}

const CATEGORY: Record<Kind, ActivityCategory> = {
  food: "food",
  cafe: "cafe",
  tea: "tea-house",
  bar: "nightlife",
  market: "shopping",
};

// Cuisines OpenStreetMap les plus fréquentes en Chine (valeur du tag
// « cuisine », séparée par des points-virgules).
const CUISINES: Record<string, LocalizedText> = {
  sichuan: {
    fr: "Restaurant sichuanais",
    en: "Sichuan restaurant",
    zh: "川菜馆",
  },
  hot_pot: { fr: "Fondue chinoise", en: "Hot pot restaurant", zh: "火锅店" },
  hotpot: { fr: "Fondue chinoise", en: "Hot pot restaurant", zh: "火锅店" },
  noodle: { fr: "Restaurant de nouilles", en: "Noodle shop", zh: "面馆" },
  noodles: { fr: "Restaurant de nouilles", en: "Noodle shop", zh: "面馆" },
  dumpling: { fr: "Raviolis chinois", en: "Dumpling house", zh: "饺子馆" },
  dim_sum: { fr: "Dim sum", en: "Dim sum restaurant", zh: "茶点" },
  cantonese: {
    fr: "Restaurant cantonais",
    en: "Cantonese restaurant",
    zh: "粤菜馆",
  },
  hunan: { fr: "Restaurant du Hunan", en: "Hunan restaurant", zh: "湘菜馆" },
  yunnan: {
    fr: "Restaurant du Yunnan",
    en: "Yunnan restaurant",
    zh: "云南菜馆",
  },
  xinjiang: {
    fr: "Restaurant ouïghour",
    en: "Xinjiang restaurant",
    zh: "新疆菜馆",
  },
  uyghur: {
    fr: "Restaurant ouïghour",
    en: "Uyghur restaurant",
    zh: "新疆菜馆",
  },
  muslim: {
    fr: "Restaurant hui (halal)",
    en: "Halal restaurant",
    zh: "清真餐厅",
  },
  halal: { fr: "Restaurant halal", en: "Halal restaurant", zh: "清真餐厅" },
  beijing: { fr: "Cuisine pékinoise", en: "Beijing cuisine", zh: "京菜馆" },
  peking_duck: { fr: "Canard laqué", en: "Peking duck", zh: "烤鸭店" },
  shanghai: {
    fr: "Cuisine de Shanghai",
    en: "Shanghai cuisine",
    zh: "本帮菜馆",
  },
  dongbei: {
    fr: "Cuisine du Nord-Est",
    en: "Dongbei restaurant",
    zh: "东北菜馆",
  },
  barbecue: { fr: "Grillades", en: "Barbecue", zh: "烧烤店" },
  bbq: { fr: "Grillades", en: "Barbecue", zh: "烧烤店" },
  seafood: { fr: "Fruits de mer", en: "Seafood restaurant", zh: "海鲜餐厅" },
  vegetarian: {
    fr: "Restaurant végétarien",
    en: "Vegetarian restaurant",
    zh: "素食餐厅",
  },
  vegan: {
    fr: "Restaurant végétalien",
    en: "Vegan restaurant",
    zh: "素食餐厅",
  },
  buddhist: {
    fr: "Restaurant végétarien bouddhiste",
    en: "Buddhist vegetarian restaurant",
    zh: "素斋馆",
  },
  tea: { fr: "Maison de thé", en: "Teahouse", zh: "茶馆" },
  coffee_shop: { fr: "Café", en: "Café", zh: "咖啡馆" },
  hakka: { fr: "Cuisine hakka", en: "Hakka restaurant", zh: "客家菜馆" },
  chaozhou: {
    fr: "Cuisine de Chaozhou",
    en: "Teochew restaurant",
    zh: "潮州菜馆",
  },
  tibetan: {
    fr: "Restaurant tibétain",
    en: "Tibetan restaurant",
    zh: "藏餐馆",
  },
  regional: { fr: "Cuisine régionale", en: "Regional cuisine", zh: "地方菜馆" },
  chinese: { fr: "Restaurant chinois", en: "Chinese restaurant", zh: "中餐馆" },
};

const WESTERN =
  /\b(pizza|burger|italian|french|american|steak_house|steak|sandwich|western|mexican|german|kebab|fries)\b/i;

/** Cuisines chinoises : ce qu'un voyageur vient chercher en priorité. */
const LOCAL = new Set(
  Object.keys(CUISINES).filter((c) => !["coffee_shop", "vegan"].includes(c)),
);

const KIND_LABEL: Record<Kind, LocalizedText> = {
  food: { fr: "Restaurant", en: "Restaurant", zh: "餐厅" },
  cafe: { fr: "Café", en: "Café", zh: "咖啡馆" },
  tea: { fr: "Maison de thé", en: "Teahouse", zh: "茶馆" },
  bar: { fr: "Bar", en: "Bar", zh: "酒吧" },
  market: { fr: "Marché", en: "Market", zh: "市场" },
};

function cuisines(tags: Record<string, string>): string[] {
  return (tags.cuisine ?? "")
    .toLowerCase()
    .split(/[;,]/)
    .map((c) => c.trim())
    .filter(Boolean);
}

// Sans tag « cuisine », le nom suffit souvent (« 老北京涮羊肉 », « Dumplings »).
const NAME_HINTS: [RegExp, string][] = [
  [/火锅|涮|hot ?pot/i, "hot_pot"],
  [/饺子|馄饨|dumpling|wonton/i, "dumpling"],
  [/烤鸭|roast duck|peking duck/i, "peking_duck"],
  [/面馆|拉面|面$|noodle/i, "noodle"],
  [/烧烤|烤肉|串|barbecue|bbq|skewer/i, "barbecue"],
  [/川菜|sichuan|szechuan/i, "sichuan"],
  [/粤菜|早茶|dim ?sum/i, "dim_sum"],
  [/清真|halal|muslim/i, "halal"],
  [/素食|素斋|vegetarian/i, "vegetarian"],
  [/海鲜|seafood/i, "seafood"],
];

function cuisineHint(tags: Record<string, string>): string | undefined {
  const name = `${tags.name ?? ""} ${tags["name:en"] ?? ""} ${tags["name:zh"] ?? ""}`;
  return NAME_HINTS.find(([re]) => re.test(name))?.[1];
}

function subCategory(kind: Kind, tags: Record<string, string>): LocalizedText {
  if (kind === "food") {
    const known =
      cuisines(tags).find((c) => CUISINES[c] && c !== "chinese") ??
      cuisineHint(tags);
    if (known) return CUISINES[known]!;
    if (tags.amenity === "food_court")
      return { fr: "Aire de restauration", en: "Food court", zh: "美食广场" };
    if (/night|夜市/i.test(`${tags.name} ${tags["name:en"] ?? ""}`))
      return { fr: "Marché de nuit", en: "Night market", zh: "夜市" };
  }
  if (
    kind === "market" &&
    /night|夜市/i.test(`${tags.name} ${tags["name:en"] ?? ""}`)
  )
    return { fr: "Marché de nuit", en: "Night market", zh: "夜市" };
  return KIND_LABEL[kind];
}

/** Nom lisible en lettres latines, s'il y en a un. */
export function readableName(tags: Record<string, string>): string | undefined {
  const candidates = [
    tags["name:en"],
    tags["name:fr"],
    tags.int_name,
    tags["name:zh-Latn-pinyin"],
    tags["name:zh_pinyin"],
    CJK.test(tags.name ?? "") ? undefined : tags.name,
  ];
  for (const c of candidates) {
    const name = c ? latinName(c) : "";
    // Le pinyin porte des tons (« Lǎomā ») : on les ignore pour le test.
    const plain = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (/[a-z]{3}/i.test(plain)) return name;
  }
  return undefined;
}

/** Nom chinois de l'adresse. */
export function chineseNameOf(
  tags: Record<string, string>,
): string | undefined {
  for (const c of [tags["name:zh-Hans"], tags["name:zh"], tags.name]) {
    if (c && CJK.test(c)) return c.trim();
  }
  return undefined;
}

/** Plus une fiche est renseignée, plus elle a de chances d'être fiable. */
export function richness(tags: Record<string, string>): number {
  let score = 0;
  if (tags["name:en"] || tags["name:fr"]) score += 2;
  if (tags.cuisine) score += 2;
  if (cuisines(tags).some((c) => LOCAL.has(c) && c !== "chinese")) score += 2;
  if (tags.opening_hours) score += 2;
  if (tags.website || tags["contact:website"]) score += 1;
  if (tags["addr:street"] || tags["addr:full"]) score += 1;
  if (tags.phone || tags["contact:phone"]) score += 1;
  if (tags.description || tags["description:en"]) score += 1;
  if (cuisineHint(tags)) score += 1;
  // Ce qu'on trouve partout ailleurs passe après la cuisine locale.
  if (
    WESTERN.test(`${tags.cuisine ?? ""} ${tags["name:en"] ?? tags.name ?? ""}`)
  )
    score -= 3;
  return score;
}

function address(tags: Record<string, string>): string | undefined {
  if (tags["addr:full"]) return tags["addr:full"];
  const street = [tags["addr:housenumber"], tags["addr:street"]]
    .filter(Boolean)
    .join(" ");
  return street || undefined;
}

export function osmInfo(el: OsmElement, tags: Record<string, string>): ActivityOsm {
  const website = tags.website ?? tags["contact:website"];
  const addr = address(tags);
  const cuisine = tags.cuisine;
  return {
    id: `${el.type}/${el.id}`,
    url: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    ...(cuisine && { cuisine }),
    ...(tags.opening_hours && { hours: tags.opening_hours }),
    ...(website && /^https?:\/\//.test(website) && { website }),
    ...(addr && { address: addr }),
  };
}

const BUDGET: Record<Kind, ActivityBudget> = {
  food: "low",
  cafe: "low",
  tea: "low",
  bar: "moderate",
  market: "free",
};

function toActivity(
  el: OsmElement,
  tags: Record<string, string>,
  kind: Kind,
  name: string,
  zh: string,
  city: CityRef,
): Activity {
  const coordinates = {
    lat: el.lat ?? el.center!.lat,
    lng: el.lon ?? el.center!.lon,
  };
  const sub = subCategory(kind, tags);
  const night = kind === "bar";
  const indoor = kind !== "market";
  return {
    slug: `osm-${city.slug}-${slugify(name)}`,
    source: "generated",
    title: { fr: name, en: name, zh },
    summary: placeSummary(sub, null, coordinates, city),
    citySlug: city.slug,
    district: { ...city.name },
    coordinates,
    category: CATEGORY[kind],
    subCategory: sub,
    difficulty: "none",
    budget: BUDGET[kind],
    duration:
      kind === "market"
        ? { minMinutes: 45, maxMinutes: 120 }
        : { minMinutes: 45, maxMinutes: 90 },
    bestTime: night
      ? ["evening", "night"]
      : kind === "cafe" || kind === "tea"
        ? ["morning", "afternoon"]
        : kind === "market"
          ? ["morning", "evening"]
          : ["afternoon", "evening"],
    recommendedSeasons: ["printemps", "ete", "automne", "hiver"],
    crowd: "moderate",
    touristLevel: "local",
    localAuthenticity: 80,
    setting: indoor ? "indoor" : "outdoor",
    weatherSensitivity: indoor ? "none" : "moderate",
    familyFriendly: !night,
    soloFriendly: true,
    nightActivity: night,
    rainCompatible: indoor,
    rating: 0,
    reviewCount: 0,
    editorialScore: Math.min(60, 40 + richness(tags) * 2),
    badges: [],
    osm: osmInfo(el, tags),
  };
}

/** Adresses de quartier d'une ville à partir des éléments OpenStreetMap. */
export function buildCityOsm(
  city: CityRef,
  elements: OsmElement[],
  existing: Activity[],
  maxKm = 12,
): OsmCityData {
  type Candidate = {
    el: OsmElement;
    tags: Record<string, string>;
    kind: Kind;
    name: string;
    zh: string;
    score: number;
  };
  const candidates: Candidate[] = [];
  for (const el of elements) {
    const tags = el.tags ?? {};
    const kind = kindOf(tags);
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!kind || lat === undefined || lng === undefined) continue;
    if (tags.brand || tags["brand:wikidata"] || tags.disused || tags.abandoned)
      continue;
    const name = readableName(tags);
    const zh = chineseNameOf(tags);
    if (!name || !zh || CHAINS.test(name)) continue;
    const point = { lat, lng };
    if (distanceKm(point, city.coordinates) > maxKm || outsideMainland(point))
      continue;
    candidates.push({ el, tags, kind, name, zh, score: richness(tags) });
  }

  // Les mieux renseignées d'abord ; à égalité, la plus proche du centre.
  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      distanceKm(
        {
          lat: a.el.lat ?? a.el.center!.lat,
          lng: a.el.lon ?? a.el.center!.lon,
        },
        city.coordinates,
      ) -
        distanceKm(
          {
            lat: b.el.lat ?? b.el.center!.lat,
            lng: b.el.lon ?? b.el.center!.lon,
          },
          city.coordinates,
        ),
  );

  const added: Activity[] = [];
  const counts: Record<Kind, number> = {
    food: 0,
    cafe: 0,
    tea: 0,
    bar: 0,
    market: 0,
  };
  const seen = new Set<string>();
  for (const c of candidates) {
    if (counts[c.kind] >= CAPS[c.kind]) continue;
    const key = normalizeName(c.name);
    if (seen.has(key)) continue;
    const activity = toActivity(c.el, c.tags, c.kind, c.name, c.zh, city);
    // Déjà présente (fiche Wikivoyage ou lieu connu) : on ne double pas.
    const duplicate = findMatch(
      {
        type: c.kind === "bar" ? "drink" : "eat",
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
