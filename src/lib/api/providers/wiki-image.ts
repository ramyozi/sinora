import "server-only";
import { unstable_cache } from "next/cache";
import { fetchJson, HttpError } from "../fetch-json";
import { wikimediaThumb } from "@/lib/wikimedia";

const BASE = "https://en.wikipedia.org/api/rest_v1/page/summary";

// Une semaine : les images d'articles changent peu.
const REVALIDATE_SECONDS = 60 * 60 * 24 * 7;

export interface WikiLeadImage {
  /** Vignette pour les cartes (960 px de large au plus). */
  url: string;
  /** Version large pour les en-tetes pleine largeur. */
  largeUrl?: string;
  width: number;
  height: number;
  /** URL de l'article source pour l'attribution. */
  articleUrl: string;
}

interface WikiSummary {
  originalimage?: { source: string; width: number; height: number };
  thumbnail?: { source: string; width: number; height: number };
  content_urls?: { desktop?: { page?: string } };
}

// Récupère l'image en tête d'un article Wikipedia (anglais).
// Renvoie `null` si l'article n'existe pas, n'a pas d'image ou en cas d'erreur.
export async function getWikiLeadImage(
  title: string,
): Promise<WikiLeadImage | null> {
  try {
    return await cachedLeadImage(title);
  } catch (error) {
    // Panne passagère (réseau, 5xx) : rien n'est mis en cache, la prochaine
    // visite réessaiera.
    console.error("[wiki-image] échec pour", title, error);
    return null;
  }
}

// Le résultat, absence d'article comprise, est gardé une semaine : un titre
// introuvable n'est plus redemandé à Wikipedia à chaque visite.
const cachedLeadImage = unstable_cache(fetchLeadImage, ["wiki-lead-image"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["wiki-image"],
});

async function fetchLeadImage(title: string): Promise<WikiLeadImage | null> {
  const url = `${BASE}/${encodeURIComponent(title)}`;
  let data: WikiSummary;
  try {
    data = await fetchJson<WikiSummary>(url, {
      revalidate: REVALIDATE_SECONDS,
      tags: ["wiki-image"],
      retries: 1,
    });
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      console.warn("[wiki-image] article introuvable :", title);
      return null;
    }
    throw error;
  }
  const image = data.originalimage ?? data.thumbnail;
  if (!image) return null;
  return imageFromUrl(
    image.source,
    data.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    image.width,
    image.height,
  );
}

/**
 * Construit une image a partir d'une URL Wikimedia connue (pipeline des
 * activites, galeries) en demandant des vignettes plutot que l'original.
 */
export function imageFromUrl(
  source: string,
  articleUrl: string,
  width = 0,
  height = 0,
): WikiLeadImage {
  const known = width > 0 ? width : undefined;
  const cardWidth = known ? Math.min(known, 960) : 0;
  return {
    url: wikimediaThumb(source, 960, known),
    largeUrl: wikimediaThumb(source, 1920, known),
    width: cardWidth,
    height: known && height ? Math.round((height * cardWidth) / known) : 0,
    articleUrl,
  };
}
