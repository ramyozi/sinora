import "server-only";
import { unstable_cache } from "next/cache";
import { getAllCities } from "@/data/cities";
import { getAllEvents, type SinoraEvent } from "@/data/events";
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

// L'agenda montre près d'un millier d'événements et d'éditions : chercher
// leur photo une par une faisait autant de lectures du cache à chaque
// visite. La carte complète est gardée en un seul bloc pendant un jour.
// La clé suit la liste des événements, pour repartir à zéro après un ajout.
const allEvents = getAllEvents({ editions: true });
const eventsKey = String(
  allEvents.reduce(
    (h, e) => (h * 31 + e.slug.length + e.slug.charCodeAt(0)) >>> 0,
    allEvents.length,
  ),
);

/** Photo de chaque événement (éditions comprises), par slug. */
export const getEventImageMap = unstable_cache(
  async (): Promise<Record<string, WikiLeadImage | null>> => {
    const hosts = new Map(getAllCities().map((c) => [c.slug, c.wikiTitle]));
    const images = await Promise.all(
      allEvents.map((e) => resolveEventImage(e, hosts.get(e.citySlug))),
    );
    return Object.fromEntries(
      allEvents.map((e, i) => [e.slug, images[i] ?? null]),
    );
  },
  ["event-image-map", eventsKey],
  { revalidate: 60 * 60 * 24, tags: ["wiki-image"] },
);
