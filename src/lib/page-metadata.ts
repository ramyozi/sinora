import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";
import { localeMeta } from "@/i18n/config";

/**
 * Complète les métadonnées d'une page pour le partage : sans cela, Open Graph
 * et Twitter reprennent le titre et la description de l'accueil définis dans
 * le layout, et un lien vers un événement s'affiche comme l'accueil.
 */
export function withSocial(locale: Locale, meta: Metadata): Metadata {
  const title = typeof meta.title === "string" ? meta.title : undefined;
  const description = meta.description ?? undefined;
  const canonical = meta.alternates?.canonical;
  const url = typeof canonical === "string" ? canonical : undefined;
  // Une page qui définit son propre bloc Open Graph perd l'image héritée du
  // layout : on renvoie vers l'image du site, qu'une image propre au segment
  // (fichier opengraph-image) remplace automatiquement.
  const image = {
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
