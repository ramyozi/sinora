import "server-only";
import type { Activity } from "@/data/activities";
import type { SavoirFaire } from "@/data/savoir-faire";
import {
  getWikiLeadImage,
  imageFromUrl,
  type WikiLeadImage,
} from "@/lib/api/providers/wiki-image";

/** Première photo trouvée parmi les articles du savoir-faire. */
export async function savoirFaireCover(
  entry: SavoirFaire,
): Promise<WikiLeadImage | null> {
  for (const title of entry.wikiTitles) {
    const image = await getWikiLeadImage(title);
    if (image) return image;
  }
  return null;
}

/** Toutes les photos des articles, dans l'ordre, sans les manquantes. */
export async function savoirFaireGallery(
  entry: SavoirFaire,
): Promise<WikiLeadImage[]> {
  const images = await Promise.all(entry.wikiTitles.map(getWikiLeadImage));
  return images.filter((i): i is WikiLeadImage => i !== null);
}

/** Photo d'un lieu lié, comme sur les pages ville. */
export function activityCover(
  activity: Activity,
): Promise<WikiLeadImage | null> | WikiLeadImage | null {
  if (activity.coverImageUrl) {
    return imageFromUrl(
      activity.coverImageUrl,
      activity.coverImageAttribution ?? "",
    );
  }
  return activity.coverWikiTitle
    ? getWikiLeadImage(activity.coverWikiTitle)
    : null;
}
