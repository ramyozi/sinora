import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { localeMeta } from "@/i18n/config";

/**
 * Complète les métadonnées d'une page pour le partage : sans cela, Open Graph
 * et Twitter reprennent le titre et la description de l'accueil définis dans
 * le layout, et un lien vers un événement s'affiche comme l'accueil.
 */
export interface SocialImage {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export function withSocial(
  locale: Locale,
  meta: Metadata,
  photo?: SocialImage | null,
): Metadata {
  const title = typeof meta.title === "string" ? meta.title : undefined;
  const description = meta.description ?? undefined;
  const canonical = meta.alternates?.canonical;
  const url = typeof canonical === "string" ? canonical : undefined;
  // Une page qui définit son propre bloc Open Graph perd l'image héritée du
  // layout : sans photo propre, on renvoie vers l'image du site.
  // Une page avec photo (événement, ville, activité) la partage telle quelle :
  // un JPEG léger que les messageries affichent, là où une image générée
  // pèserait plus d'un mégaoctet.
  const image = photo?.url
    ? {
        ...photo,
        width: photo.width || undefined,
        height: photo.height || undefined,
      }
    : {
        url: `/${locale}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Sinora",
      };
  return {
    ...meta,
    openGraph: {
      siteName: "Sinora",
      locale: localeMeta[locale].htmlLang,
      type: "website",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(url ? { url } : {}),
      images: [image],
      ...meta.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      images: [image.url],
      ...meta.twitter,
    },
  };
}
