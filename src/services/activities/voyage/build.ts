import type {
  Activity,
  ActivityBudget,
  ActivityCategory,
  ActivityVoyage,
} from "../../../data/activities/types";
import type { LocalizedText } from "../../../data/cities/types";
import { outsideMainland } from "../pipeline/gate";
import type { Listing } from "./parse";

// ============================================================================
// Fiches Wikivoyage -> activités
// ----------------------------------------------------------------------------
// Une fiche qui correspond à une activité existante l'enrichit (texte,
// horaires, prix, accès) ; les autres deviennent de nouvelles activités.
// Le texte Wikivoyage reste en anglais : la page l'indique, sans faire passer
// une traduction approximative pour du français.
// ============================================================================

export interface CityRef {
  slug: string;
  name: LocalizedText;
  coordinates: { lat: number; lng: number };
}

export interface VoyageCityData {
  /** Activités existantes enrichies : slug -> fiche Wikivoyage. */
  enrich: Record<string, ActivityVoyage>;
  /** Nouvelles activités tirées de Wikivoyage. */
  added: Activity[];
}

/** Rayon autour du centre-ville au-delà duquel une fiche est ignorée. */
export const MAX_DISTANCE_KM = 60;
/** Texte minimal pour créer une activité. */
const MIN_CONTENT = 40;
/**
 * En dessous de ce nombre d'activités, une ville accepte aussi les fiches
 * sans texte (sites avec nom chinois) : mieux qu'une ville presque vide.
 */
export const SPARSE_CITY = 40;

const CJK = /[\u3400-\u9fff]/;

// Chaînes internationales : sans intérêt pour un voyageur.
export const CHAINS =
  /\b(mcdonald'?s|kfc|pizza hut|starbucks|burger king|subway|costa coffee|dicos|papa john'?s|domino'?s|hard rock cafe|haagen-dazs|dairy queen|tim hortons|wagas|element fresh|blue frog|ikea|walmart|carrefour)\b/i;

export function commonsUrl(file: string): string {
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, "_"))}`;
}

export function distanceKm(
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

/** Premier nom chinois d'un champ « alt » (« 锦里古街 (jǐn lǐ gǔ jiē) »). */
export function chineseName(alt: string | undefined): string | undefined {
  const m = alt?.match(/[\u3400-\u9fff][\u3400-\u9fff·・\d]*/);
  return m ? m[0] : undefined;
}

const GENERIC =
  /\b(the|of|and|temple|park|museum|street|road|square|garden|gardens|hall|restaurant|bar|cafe|old|ancient|scenic|area|spot)\b/g;

export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\u3400-\u9fff ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(name: string): Set<string> {
  return new Set(
    normalizeName(name)
      .replace(GENERIC, " ")
      .split(" ")
      .filter((t) => t.length > 1),
  );
}

function overlap(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let common = 0;
  for (const t of ta) if (tb.has(t)) common++;
  return common / Math.min(ta.size, tb.size);
}

/** Activité existante qui désigne le même lieu que la fiche, s'il y en a une. */
export function findMatch(
  listing: Listing,
  existing: Activity[],
  zhLabels: Record<string, string> = {},
): Activity | undefined {
  const name = normalizeName(latinName(listing.name) || listing.name);
  const zh =
    chineseName(listing.alt) ??
    chineseName(listing.name) ??
    (listing.wikidata ? zhLabels[listing.wikidata] : undefined);
  const wiki = listing.wikipedia?.replace(/_/g, " ").toLowerCase();
  let best: { a: Activity; d: number } | undefined;
  for (const a of existing) {
    const d = distanceKm(listing, a.coordinates);
    const sameName = normalizeName(a.title.en) === name;
    if (!sameName && d > 3) continue;
    const aZh = a.title.zh.replace(/\s/g, "");
    const wikis = [a.coverWikiTitle, ...(a.galleryWikiTitles ?? [])].map((t) =>
      t?.toLowerCase(),
    );
    const same =
      sameName ||
      (zh && aZh === zh) ||
      (wiki && wikis.includes(wiki)) ||
      // Nom chinois contenu dans l'autre (« 直面兵马俑 » et « 兵马俑 »).
      (zh &&
        zh.length >= 2 &&
        aZh.length >= 2 &&
        d < 2 &&
        (aZh.includes(zh) || zh.includes(aZh))) ||
      (d < 0.15 && overlap(a.title.en, listing.name) >= 0.5) ||
      (d < 1 && overlap(a.title.en, listing.name) >= 0.6);
    if (same && (!best || d < best.d)) best = { a, d };
  }
  return best?.a;
}

// Même lieu sous deux noms, vérifié à la main : « ville:nom Wikivoyage »
// -> racine du slug existant (sans l'identifiant final, qui change quand
// le pipeline régénère la ville).
export const VOYAGE_ALIASES: Record<string, string> = {
  "pekin:five pagoda temple": "gen-zhenjue-temple",
  "pekin:drum and bell towers": "gen-gulou-and-zhonglou",
  "shanghai:shanghai disney resort": "gen-shanghai-disneyland-park",
  "chengdu:shuijingfang museum": "gen-shuijing-street-distillery-ruins",
  "guilin:seven star park": "gen-qixing-park",
  "hangzhou:fenghuang temple": "gen-phoenix-mosque",
  "kunming:black dragon pool park": "gen-longquan-temple-yunnan",
  "datong:church of our lady of the sacred heart":
    "gen-cathedral-of-the-immaculate-heart-of-mary-in-dat",
  "guangzhou:memorial to the sanyuanli people s struggle":
    "gen-site-of-the-quell-the-british-corps-at-sanyuanli",
  "guangzhou:city god temple": "gen-chenghuang-temple-of-guangzhou",
  "xiamen:jiageng park": "gen-kah-kee-park",
  "qingdao:little qingdao island": "gen-xiao-qingdao-lighthouse",
  "qingdao:german governor s residence": "gen-qingdao-guest-house",
  "wuhan:former residence of song qingling in hankou":
    "gen-russo-chinese-bank-building-wuhan",
};

/** Ancien slug d'une fiche fusionnée -> racine du slug du lieu gardé. */
export function voyageAliasRedirects(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(VOYAGE_ALIASES).map(([key, stem]) => {
      const [city, name] = key.split(/:(.*)/);
      return [`wv-${city}-${slugify(name!)}`, stem];
    }),
  );
}

const has = (text: string, re: RegExp) => re.test(text);

export function listingCategory(l: Listing): ActivityCategory {
  const text = `${l.name} ${l.content}`.toLowerCase();
  const name = l.name.toLowerCase();
  if (l.type === "eat")
    return has(name, /\b(tea ?house|teahouse)\b/)
      ? "tea-house"
      : has(name, /\b(caf[eé]|coffee|bakery)\b/)
        ? "cafe"
        : "food";
  if (l.type === "drink")
    return has(name, /\b(tea ?house|teahouse|tea)\b/)
      ? "tea-house"
      : has(name, /\b(caf[eé]|coffee)\b/)
        ? "cafe"
        : "nightlife";
  if (has(name, /\b(museum|gallery|art space|exhibition|memorial hall)\b/))
    return "museum";
  if (
    has(
      name,
      /\b(temple|monastery|mosque|church|cathedral|pagoda|shrine|lamasery|nunnery|gompa)\b/,
    )
  )
    return "spiritual";
  if (has(name, /\b(theat(er|re)|opera|acrobat|show|concert|kungfu show)\b/))
    return "show";
  if (has(name, /\b(cruise|boat|ferry)\b/)) return "cruise";
  if (has(name, /\b(hike|hiking|trail|trek)\b/)) return "hiking";
  if (has(name, /\b(class|course|cooking|workshop|lesson)\b/))
    return "workshop";
  if (has(name, /\b(market|mall|shopping)\b/)) return "shopping";
  if (has(name, /\b(park|garden|gardens|zoo|botanical)\b/)) return "park";
  if (
    has(
      name,
      /\b(mountain|mount|lake|river|cave|waterfall|valley|gorge|beach|island|forest|wetland)\b|\bshan\b/,
    )
  )
    return "nature";
  if (
    has(
      name,
      /\b(tv tower|television tower|viewpoint|observation|lookout|viewing platform|sky ?deck)\b/,
    )
  )
    return "viewpoint";
  if (
    has(
      name,
      /\b(street|alley|lane|hutong|old town|ancient town|quarter|village)\b/,
    )
  )
    return "historic-quarter";
  if (l.type === "do")
    return has(text, /\b(spa|massage|hot spring)\b/) ? "zen" : "stroll";
  return "monument";
}

const SUB: Record<ActivityCategory, LocalizedText> = {
  food: { fr: "Restaurant", en: "Restaurant", zh: "餐厅" },
  cafe: { fr: "Café", en: "Café", zh: "咖啡馆" },
  "tea-house": { fr: "Maison de thé", en: "Teahouse", zh: "茶馆" },
  nightlife: { fr: "Bar", en: "Bar", zh: "酒吧" },
  museum: { fr: "Musée", en: "Museum", zh: "博物馆" },
  spiritual: { fr: "Lieu de culte", en: "Place of worship", zh: "宗教场所" },
  show: { fr: "Spectacle", en: "Show", zh: "演出" },
  cruise: { fr: "Balade en bateau", en: "Boat trip", zh: "游船" },
  hiking: { fr: "Randonnée", en: "Hike", zh: "徒步" },
  workshop: { fr: "Atelier", en: "Workshop", zh: "体验课" },
  shopping: { fr: "Marché et boutiques", en: "Market", zh: "市场" },
  park: { fr: "Parc et jardin", en: "Park", zh: "公园" },
  nature: { fr: "Site naturel", en: "Nature", zh: "自然景观" },
  viewpoint: { fr: "Point de vue", en: "Viewpoint", zh: "观景点" },
  "historic-quarter": {
    fr: "Quartier ancien",
    en: "Historic quarter",
    zh: "历史街区",
  },
  zen: { fr: "Détente", en: "Relaxation", zh: "休闲" },
  stroll: { fr: "À faire", en: "Things to do", zh: "体验" },
  monument: { fr: "Site à voir", en: "Sight", zh: "景点" },
  transport: { fr: "Transport", en: "Transport", zh: "交通" },
  "photo-spot": { fr: "Spot photo", en: "Photo spot", zh: "拍照点" },
  gaming: { fr: "Jeux", en: "Games", zh: "游戏" },
  karaoke: { fr: "Karaoké", en: "Karaoke", zh: "KTV" },
  thrill: { fr: "Sensations et loisirs", en: "Thrills and fun", zh: "游乐" },
  excursion: { fr: "Excursion", en: "Excursion", zh: "一日游" },
  "multi-day": { fr: "Séjour", en: "Multi-day trip", zh: "多日游" },
  cinema: { fr: "Cinéma", en: "Cinema", zh: "电影院" },
  iconic: { fr: "Incontournable", en: "Iconic", zh: "必游" },
};

/** Gamme de prix d'après le champ « price » (yuans). */
export function budgetFrom(
  price: string | undefined,
  category: ActivityCategory,
): ActivityBudget {
  if (price && /\bfree\b/i.test(price) && !/\d/.test(price)) return "free";
  const amounts = [...(price ?? "").matchAll(/(\d{1,5})/g)].map((m) =>
    Number(m[1]),
  );
  const max = amounts.length ? Math.max(...amounts) : null;
  if (max === null) return category === "historic-quarter" ? "free" : "low";
  if (max <= 50) return "low";
  if (max <= 150) return "moderate";
  if (max <= 400) return "high";
  return "premium";
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/** Première phrase (ou deux si la première est courte), 240 caractères max. */
export function lead(text: string): string {
  const sentences = text
    .split(/(?<=[a-z0-9)"]{2}[.!?])\s+(?=[A-Z"(])/)
    .filter(Boolean);
  if (sentences.length === 0) return text;
  let out = sentences[0]!.trim();
  if (out.length < 70 && sentences[1]) out += ` ${sentences[1].trim()}`;
  if (out.length > 240) out = `${out.slice(0, 237).replace(/\s+\S*$/, "")}...`;
  return out;
}

export function pageUrl(page: string): string {
  return `https://en.wikivoyage.org/wiki/${encodeURIComponent(page.replace(/ /g, "_")).replace(/%2F/g, "/")}`;
}

export function toVoyage(l: Listing): ActivityVoyage {
  return {
    page: l.page,
    url: pageUrl(l.page),
    name: l.name,
    text: l.content,
    ...(l.address && { address: l.address }),
    ...(l.directions && { directions: l.directions }),
    ...(l.hours && { hours: l.hours }),
    ...(l.price && { price: l.price }),
    ...(l.url && /^https?:\/\//.test(l.url) && { website: l.url }),
  };
}

/** Nom lisible sans sa partie chinoise (« 704 project (704工程) »). */
export function latinName(name: string): string {
  return name
    .replace(/\([^)]*[\u3400-\u9fff][^)]*\)/g, "")
    .replace(/[\u3400-\u9fff·・]+/g, "")
    .replace(/\s+/g, " ")
    .replace(/[\s,;:/-]+$/, "")
    .trim();
}

/** Catégories où un nom latin d'enseigne suffit (bars, restaurants). */
const SIGN_CATEGORIES = new Set<ActivityCategory>([
  "food",
  "cafe",
  "nightlife",
  "tea-house",
]);

const district = (page: string): string | undefined =>
  page.includes("/") ? page.split("/").pop() : undefined;

function newActivity(
  l: Listing,
  city: CityRef,
  images: Record<string, string>,
  zhLabels: Record<string, string>,
): Activity {
  const name = latinName(l.name) || l.name;
  const photo = l.image ?? (l.wikidata ? images[l.wikidata] : undefined);
  const known = Boolean(l.wikipedia || l.wikidata);
  const category = listingCategory(l);
  const sub = SUB[category];
  const zone = district(l.page);
  const zh =
    chineseName(l.alt) ??
    chineseName(l.name) ??
    (l.wikidata ? zhLabels[l.wikidata] : undefined);
  const eatDrink = l.type === "eat" || l.type === "drink";
  const night = category === "nightlife";
  const indoor = [
    "food",
    "cafe",
    "tea-house",
    "nightlife",
    "museum",
    "show",
    "workshop",
    "zen",
  ].includes(category);
  const where = zone
    ? {
        fr: `${sub.fr} à ${city.name.fr}, quartier ${zone}.`,
        zh: `${city.name.zh}${zone}的${sub.zh}。`,
      }
    : {
        fr: `${sub.fr} à ${city.name.fr}.`,
        zh: `${city.name.zh}的${sub.zh}。`,
      };
  return {
    slug: `wv-${city.slug}-${slugify(name)}`,
    source: "generated",
    title: { fr: name, en: name, zh: zh ?? name },
    summary: {
      fr: where.fr,
      en: l.content
        ? lead(l.content)
        : zone
          ? `${sub.en} in ${zone}, ${city.name.en}.`
          : `${sub.en} in ${city.name.en}.`,
      zh: where.zh,
    },
    citySlug: city.slug,
    district: zone ? { fr: zone, en: zone, zh: zone } : { ...city.name },
    coordinates: { lat: l.lat, lng: l.lng },
    category,
    subCategory: sub,
    difficulty: category === "hiking" ? "moderate" : eatDrink ? "none" : "easy",
    budget: budgetFrom(l.price, category),
    duration: eatDrink
      ? { minMinutes: 45, maxMinutes: 120 }
      : category === "hiking" || category === "nature"
        ? { minMinutes: 120, maxMinutes: 300 }
        : { minMinutes: 60, maxMinutes: 120 },
    bestTime: night
      ? ["evening", "night"]
      : eatDrink
        ? ["afternoon", "evening"]
        : ["morning", "afternoon"],
    recommendedSeasons: indoor
      ? ["printemps", "ete", "automne", "hiver"]
      : ["printemps", "automne"],
    crowd: "moderate",
    touristLevel: eatDrink ? "local" : "mixed",
    localAuthenticity: eatDrink ? 70 : 55,
    setting: indoor ? "indoor" : "outdoor",
    weatherSensitivity: indoor ? "none" : "moderate",
    familyFriendly: !night,
    soloFriendly: true,
    nightActivity: night,
    rainCompatible: indoor,
    rating: 0,
    reviewCount: 0,
    editorialScore: (eatDrink ? 50 : 55) + (known ? 12 : 0) + (photo ? 5 : 0),
    badges: [],
    ...(photo && {
      coverImageUrl: commonsUrl(photo),
      coverImageAttribution: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.replace(/ /g, "_"))}`,
    }),
    voyage: { ...toVoyage(l), name },
  };
}

/** Données Wikivoyage d'une ville à partir de ses fiches. */
export function buildCityVoyage(
  city: CityRef,
  listings: Listing[],
  existing: Activity[],
  images: Record<string, string> = {},
  zhLabels: Record<string, string> = {},
): VoyageCityData {
  const enrich: Record<string, ActivityVoyage> = {};
  const added: Activity[] = [];
  const seen = new Set<string>();
  for (const l of listings) {
    if (distanceKm(l, city.coordinates) > MAX_DISTANCE_KM) continue;
    if (outsideMainland(l)) continue;
    const key = normalizeName(latinName(l.name) || l.name);
    if (seen.has(key) || CHAINS.test(l.name)) continue;
    seen.add(key);

    const alias =
      VOYAGE_ALIASES[
        `${city.slug}:${normalizeName(latinName(l.name) || l.name)}`
      ];
    const match = alias
      ? existing.find(
          (a) => a.slug === alias || a.slug.replace(/-\d+$/, "") === alias,
        )
      : findMatch(l, existing, zhLabels);
    if (match) {
      if (l.content.length >= MIN_CONTENT && !enrich[match.slug])
        enrich[match.slug] = toVoyage(l);
      continue;
    }
    // Fiche sans texte : gardée seulement pour un site à voir ou à faire qui
    // a un nom chinois (Fenghuang ne décrit ses monuments que par leur nom).
    const bare = l.content.length < MIN_CONTENT;
    if (bare && existing.length >= SPARSE_CITY) continue;
    if (bare && (l.type === "eat" || l.type === "drink")) continue;
    if (bare && !chineseName(l.alt) && !chineseName(l.name)) continue;
    // Les fiches sans nom latin lisible ou au nom purement chinois restent
    // de côté : la carte doit pouvoir se lire en français et en anglais.
    if (!/[a-z]{3}/i.test(latinName(l.name))) continue;
    const activity = newActivity(l, city, images, zhLabels);
    // Un site sans nom chinois serait illisible pour un lecteur chinois ;
    // une enseigne de bar ou de restaurant garde son nom latin.
    if (!CJK.test(activity.title.zh) && !SIGN_CATEGORIES.has(activity.category))
      continue;
    if (added.some((a) => a.slug === activity.slug)) continue;
    if (
      added.some(
        (a) =>
          distanceKm(a.coordinates, activity.coordinates) < 0.05 &&
          overlap(a.title.en, activity.title.en) >= 0.5,
      )
    )
      continue;
    added.push(activity);
  }
  return { enrich, added };
}
