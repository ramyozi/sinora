import "server-only";
import { unstable_cache } from "next/cache";
import { loadPageImage } from "./wiki-batch";
import { isPhotoUrl, wikimediaThumb } from "@/lib/wikimedia";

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

// Les demandes manquantes du cache partent groupées (voir wiki-batch).
async function fetchLeadImage(title: string): Promise<WikiLeadImage | null> {
  const page = await loadPageImage(title);
  if (!page || !isPhotoUrl(page.source)) return null;
  return imageFromUrl(page.source, page.articleUrl, page.width, page.height);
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
