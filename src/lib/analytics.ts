import { track } from "@vercel/analytics";

// Mesure d'audience : Vercel Web Analytics, sans cookie ni donnée
// personnelle. Le script n'est chargé qu'en production (voir
// components/site-analytics.tsx) : ailleurs, ces appels ne partent nulle part.

export type AnalyticsEvent =
  | { name: "view_change"; props: { list: string; view: string } }
  | { name: "trip_created"; props: { mode: string } }
  | { name: "trip_offline_ready"; props?: undefined }
  | { name: "show_chinese"; props: { kind: string } }
  | { name: "ui_switch"; props: { to: string } }
  | { name: "trip_shared"; props?: undefined }
  | { name: "calendar_subscribe"; props: { target: string } };

/** Un visiteur qui refuse le suivi, ou un navigateur piloté par des tests. */
export function trackingRefused(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.doNotTrack === "1" || navigator.webdriver === true;
}

export function trackEvent(event: AnalyticsEvent): void {
  if (trackingRefused()) return;
  try {
    track(event.name, event.props);
  } catch {
    // La mesure ne doit jamais casser un parcours.
  }
}

/**
 * Adresse envoyée à l'outil : sans fragment (un voyage partagé y est
 * encodé) et sans identifiant de voyage du carnet.
 */
export function anonymizeUrl(url: string): string {
  const u = new URL(url);
  u.hash = "";
  u.pathname = u.pathname.replace(
    /^\/(fr|en|zh)\/journal\/(?!partage$)[^/]+/,
    "/$1/journal/[voyage]",
  );
  return u.toString();
}
