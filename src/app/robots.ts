import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Les listes filtrées (?ville=…&page=…) donnent des milliers d'adresses
    // pour le même contenu : les robots s'en tiennent aux pages sans
    // paramètres, toutes listées dans le plan du site.
    rules: { userAgent: "*", allow: "/", disallow: ["/*?", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
