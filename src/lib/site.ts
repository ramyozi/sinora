/**
 * URL publique du site, sans barre finale. Une seule source pour les
 * metadonnees (metadataBase, canonical, hreflang), robots.txt et le
 * sitemap. Surchargeable par NEXT_PUBLIC_SITE_URL (preview, autre domaine).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://sinora.ramzibenmansour.com"
).replace(/\/+$/, "");
