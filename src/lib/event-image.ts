import "server-only";
import type { SinoraEvent } from "@/data/events";
import {
  getWikiLeadImage,
  imageFromUrl,
  type WikiLeadImage,
} from "@/lib/api/providers/wiki-image";

/**
 * Photo d'un événement, dans l'ordre :
 * 1. la photo choisie à la main (`imageUrl`, fichier Wikimedia Commons), qui
 *    montre l'événement lui-même ;
 * 2. l'image en tête de l'article Wikipédia (`wikiTitle`), souvent la ville
 *    ou un monument voisin, sauf si elle a été écartée (`wikiImage: false`) ;
 * 3. la photo de la ville hôte, pour ne jamais laisser de carte vide.
 */
export async function resolveEventImage(
  event: SinoraEvent,
  hostWikiTitle?: string,
): Promise<WikiLeadImage | null> {
  if (event.imageUrl) {
    return imageFromUrl(event.imageUrl, commonsPage(event.imageUrl));
  }
  if (event.wikiTitle && event.wikiImage !== false) {
    const image = await getWikiLeadImage(event.wikiTitle);
    if (image) return image;
  }
  return hostWikiTitle ? getWikiLeadImage(hostWikiTitle) : null;
}

/** Page Commons du fichier, pour l'attribution. */
export function commonsPage(url: string): string {
  const match = url.match(/Special:FilePath\/([^?#]+)/i);
  return match ? `https://commons.wikimedia.org/wiki/File:${match[1]}` : url;
}
