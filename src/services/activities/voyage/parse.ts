// ============================================================================
// Lecture des fiches Wikivoyage
// ----------------------------------------------------------------------------
// Les pages Wikivoyage (anglais) listent les lieux dans des modèles :
// {{see|name=...|lat=...|long=...|content=...}}, idem do, eat, drink, ou
// {{listing|type=see|...}}. On extrait ces fiches et on nettoie leur texte.
// ============================================================================

export type ListingType = "see" | "do" | "eat" | "drink";

export interface Listing {
  type: ListingType;
  name: string;
  alt?: string;
  lat: number;
  lng: number;
  url?: string;
  address?: string;
  directions?: string;
  hours?: string;
  price?: string;
  wikipedia?: string;
  wikidata?: string;
  /** Fichier Wikimedia Commons de la fiche (« image= »). */
  image?: string;
  content: string;
  /** Page d'où vient la fiche (« Beijing/Dongcheng »). */
  page: string;
}

const TYPES = new Set<ListingType>(["see", "do", "eat", "drink"]);
const SECTION_TYPES: Record<string, ListingType> = {
  see: "see",
  do: "do",
  eat: "eat",
  drink: "drink",
};

/** Position de la fin du modèle ouvert en `start` (après les `}}`). */
function templateEnd(text: string, start: number): number {
  let depth = 0;
  for (let i = start; i < text.length - 1; i++) {
    const two = text.slice(i, i + 2);
    if (two === "{{" || two === "[[") {
      depth++;
      i++;
    } else if (two === "}}" || two === "]]") {
      depth--;
      i++;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/** Découpe le corps d'un modèle en paramètres, au premier niveau seulement. */
export function templateParams(body: string): {
  name: string;
  params: Record<string, string>;
  positional: string[];
} {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < body.length; i++) {
    const two = body.slice(i, i + 2);
    if (two === "{{" || two === "[[") {
      depth++;
      current += two;
      i++;
    } else if (two === "}}" || two === "]]") {
      depth--;
      current += two;
      i++;
    } else if (body[i] === "|" && depth === 0) {
      parts.push(current);
      current = "";
    } else current += body[i];
  }
  parts.push(current);
  const params: Record<string, string> = {};
  const positional: string[] = [];
  for (const part of parts.slice(1)) {
    const eq = part.indexOf("=");
    const key = eq > 0 ? part.slice(0, eq).trim().toLowerCase() : "";
    if (key && /^[a-z_ ]+$/.test(key)) params[key] = part.slice(eq + 1).trim();
    else positional.push(part.trim());
  }
  return { name: parts[0]!.trim().toLowerCase(), params, positional };
}

const ENTITIES: Record<string, string> = {
  "&yen;": "¥",
  "&nbsp;": " ",
  "&amp;": "&",
  "&ndash;": "-",
  "&mdash;": ", ",
  "&quot;": '"',
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
};

/** Texte lisible à partir du wikitext d'un paramètre. */
export function cleanWikitext(raw: string): string {
  let s = raw.replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(/<ref[^>]*\/>/gi, "").replace(/<ref[\s\S]*?<\/ref>/gi, "");
  // Modèles imbriqués, du plus profond au plus externe.
  for (let guard = 0; guard < 10 && s.includes("{{"); guard++) {
    s = s.replace(/\{\{([^{}]*)\}\}/g, (_, body: string) => {
      const { name, positional } = templateParams(body);
      if (name === "cny" || name === "rmb")
        return positional[0] ? `¥${positional[0]}` : "¥";
      if (name === "lang" || name === "zh" || name === "lang-zh")
        return positional[positional.length - 1] ?? "";
      if (name === "nowrap" || name === "small") return positional[0] ?? "";
      return "";
    });
  }
  s = s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1");
  s = s.replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1");
  s = s.replace(/\[https?:\/\/[^\]]+\]/g, "");
  s = s.replace(/'{2,}/g, "");
  s = s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "");
  s = s.replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? " ");
  // Transcriptions entre parenthèses : « (Chinese: 围棋 wéiqí) ».
  s = s.replace(
    /\s*\((?:simplified |traditional )?(?:chinese|pinyin|mandarin|cantonese)\s*:[^)]*\)/gi,
    "",
  );
  s = s.replace(/\u2014/g, ", ").replace(/\u2013/g, "-");
  s = s.replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1");
  return s.trim();
}

function coordinate(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value.replace(/,/g, ".").trim());
  return Number.isFinite(n) && n !== 0 ? n : null;
}

const optional = (v: string | undefined): string | undefined => {
  const c = v ? cleanWikitext(v) : "";
  return c ? c : undefined;
};

/** Fiches d'une page Wikivoyage, avec coordonnées uniquement. */
export function extractListings(wikitext: string, page: string): Listing[] {
  const text = wikitext.replace(/<!--[\s\S]*?-->/g, "");
  const listings: Listing[] = [];
  const headings = [...text.matchAll(/^==\s*([^=].*?)\s*==\s*$/gm)].map(
    (m) => ({ at: m.index!, title: m[1]!.trim().toLowerCase() }),
  );
  const sectionAt = (pos: number): string => {
    let title = "";
    for (const h of headings) if (h.at < pos) title = h.title;
    return title;
  };

  const opening = /\{\{\s*(see|do|eat|drink|listing)\s*(?=[|\n}])/gi;
  for (const m of text.matchAll(opening)) {
    const start = m.index!;
    const end = templateEnd(text, start);
    if (end < 0) continue;
    const { name, params } = templateParams(text.slice(start + 2, end - 2));
    const declared =
      name === "listing" ? (params.type ?? "").toLowerCase() : name;
    const type = (
      TYPES.has(declared as ListingType)
        ? declared
        : SECTION_TYPES[sectionAt(start)]
    ) as ListingType | undefined;
    if (!type) continue;
    const lat = coordinate(params.lat);
    const lng = coordinate(params.long ?? params.lon ?? params.lng);
    const listingName = optional(params.name);
    if (lat === null || lng === null || !listingName) continue;
    listings.push({
      type,
      name: listingName,
      alt: optional(params.alt),
      lat,
      lng,
      url: params.url?.trim() || undefined,
      address: optional(params.address),
      directions: optional(params.directions),
      hours: optional(params.hours),
      price: optional(params.price),
      wikipedia: params.wikipedia?.trim() || undefined,
      wikidata: /^Q\d+$/.test(params.wikidata?.trim() ?? "")
        ? params.wikidata!.trim()
        : undefined,
      image: params.image?.trim().replace(/^(file|image):/i, "") || undefined,
      content: cleanWikitext(params.content ?? params.description ?? ""),
      page,
    });
  }
  return listings;
}
