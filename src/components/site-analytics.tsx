"use client";

import { Analytics } from "@vercel/analytics/next";
import { anonymizeUrl, trackingRefused } from "@/lib/analytics";

// Monté seulement en production (layout) : vues de pages et événements
// anonymes, sans cookie. Do Not Track et les navigateurs de test sont
// respectés : rien n'est envoyé.
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) =>
        trackingRefused() ? null : { ...event, url: anonymizeUrl(event.url) }
      }
    />
  );
}
