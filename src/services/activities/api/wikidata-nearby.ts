import { cached } from "../cache/activitiesCache";
import type { OverpassPoi } from "../types";

// ============================================================================
// Source complementaire : lieux Wikidata autour du centre de la ville
// ----------------------------------------------------------------------------
// En Chine continentale, OpenStreetMap relie rarement ses lieux a Wikidata :
// Chongqing ne renvoyait qu'un seul lieu exploitable. On interroge donc aussi
// Wikidata directement (musees, temples, parcs, pagodes...) dans un rayon
// autour de la ville. Chaque resultat prend la forme d'un POI aux tags OSM
// equivalents, pour suivre le meme pipeline (textes, filtrage, score).
// ============================================================================

const ENDPOINT = "https://query.wikidata.org/sparql";
const USER_AGENT = "Sinora/1.0 (https://sinora.ramzibenmansour.com)";

/** Classe Wikidata (P31) et tags OSM equivalents. */
const CLASS_TAGS: Record<string, Record<string, string>> = {
  Q33506: { tourism: "museum" }, // musee
  Q207694: { tourism: "museum" }, // musee d'art
  Q16735822: { tourism: "museum" }, // musee d'histoire
  Q5393308: { amenity: "place_of_worship", religion: "buddhist" }, // temple bouddhiste
  Q1151612: { amenity: "place_of_worship", religion: "taoist" }, // temple taoiste
  Q618618: { amenity: "place_of_worship", historic: "temple" }, // temple de Confucius
  Q44539: { amenity: "place_of_worship", historic: "temple" }, // temple
  Q249027: { historic: "temple" }, // temple des ancetres
  Q32815: { amenity: "place_of_worship", historic: "mosque" }, // mosquee
  Q16970: { amenity: "place_of_worship", historic: "church" }, // eglise
  Q2977: { amenity: "place_of_worship", historic: "church" }, // cathedrale
  Q199451: { historic: "pagoda", building: "pagoda" }, // pagode
  Q22698: { leisure: "park" }, // parc
  Q22746: { leisure: "park" }, // parc urbain
  Q1107656: { leisure: "garden" }, // jardin
  Q167346: { leisure: "garden" }, // jardin botanique
  Q839954: { historic: "archaeological_site" }, // site archeologique
  Q162875: { historic: "tomb" }, // mausolee
  Q381885: { historic: "tomb" }, // tombe
  Q5003624: { historic: "memorial" }, // memorial
  Q4989906: { historic: "monument" }, // monument
  Q1081138: { historic: "heritage" }, // site historique
  Q15661340: { historic: "archaeological_site" }, // cite antique
  Q16560: { historic: "palace" }, // palais
  Q82117: { historic: "city_gate" }, // porte de ville
  Q16748868: { historic: "city_wall" }, // remparts
  Q12518: { historic: "tower" }, // tour
  Q570116: { tourism: "attraction" }, // attraction touristique
  Q43501: { tourism: "zoo" }, // zoo
  Q2416723: { tourism: "theme_park" }, // parc a theme
  Q2281788: { tourism: "aquarium" }, // aquarium
  Q24354: { amenity: "theatre" }, // theatre
  Q174782: { tourism: "attraction" }, // place
  Q8502: { natural: "peak" }, // montagne
  Q23397: { tourism: "attraction" }, // lac
  Q35509: { tourism: "attraction" }, // grotte
  Q34038: { tourism: "attraction" }, // cascade
  Q46169: { leisure: "nature_reserve" }, // parc national
  Q179049: { leisure: "nature_reserve" }, // reserve naturelle
};

/** Nombre minimal de liens de site (Wikipedia, Commons...) : la notoriete. */
const MIN_SITELINKS = 2;

interface SparqlBinding {
  item: { value: string };
  lat: { value: string };
  lon: { value: string };
  class: { value: string };
  links: { value: string };
}

function buildQuery(lat: number, lng: number, radiusKm: number): string {
  const classes = Object.keys(CLASS_TAGS)
    .map((q) => `wd:${q}`)
    .join(" ");
  return `SELECT ?item ?lat ?lon ?class (COUNT(DISTINCT ?sl) AS ?links) WHERE {
  SERVICE wikibase:around {
    ?item wdt:P625 ?loc .
    bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral .
    bd:serviceParam wikibase:radius "${radiusKm}" .
  }
  ?item wdt:P18 ?image .
  {
    VALUES ?class { ${classes} }
    ?item wdt:P31 ?class .
  } UNION {
    # Site protege (patrimoine national ou provincial) : souvent le seul
    # indice pour les lieux chinois, peu types en musee ou temple.
    ?item wdt:P1435 ?heritage .
    BIND(wd:Q1081138 AS ?class)
  }
  ?sl schema:about ?item .
  BIND(geof:latitude(?loc) AS ?lat)
  BIND(geof:longitude(?loc) AS ?lon)
}
GROUP BY ?item ?lat ?lon ?class
HAVING (COUNT(DISTINCT ?sl) >= ${MIN_SITELINKS})
ORDER BY DESC(?links)
LIMIT 500`;
}

async function query(sparql: string): Promise<SparqlBinding[]> {
  let lastError = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/sparql-results+json",
          "User-Agent": USER_AGENT,
        },
        body: `query=${encodeURIComponent(sparql)}`,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        results: { bindings: SparqlBinding[] };
      };
      return data.results.bindings;
    } catch (error) {
      lastError = (error as Error).message;
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)));
    }
  }
  throw new Error(`Wikidata SPARQL indisponible (${lastError})`);
}

/** Lieux Wikidata notables dans un rayon autour d'un point. */
export async function fetchWikidataNearby(
  citySlug: string,
  center: { lat: number; lng: number },
  radiusKm = 25,
): Promise<OverpassPoi[]> {
  const key = `wikidata-nearby-${citySlug}-${center.lat.toFixed(2)}_${center.lng.toFixed(2)}-${radiusKm}`;
  return cached(key, async () => {
    const rows = await query(buildQuery(center.lat, center.lng, radiusKm));
    const seen = new Set<string>();
    const pois: OverpassPoi[] = [];
    for (const row of rows) {
      const id = row.item.value.split("/").pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      const cls = row.class.value.split("/").pop()!;
      pois.push({
        osmId: `wikidata/${id}`,
        lat: Number(row.lat.value),
        lng: Number(row.lon.value),
        tags: { ...CLASS_TAGS[cls], wikidata: id },
      });
    }
    return pois;
  });
}
