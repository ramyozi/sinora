import "server-only";
import type { RenderMode } from "./render-mode";
import { activeSeason, type ActiveSeason } from "./season-theme";

/** Date du jour en Chine, au format yyyy-mm-dd. */
export function chinaToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Thème de saison du jour, sauf si le visiteur l'a désactivé. */
export function getSeason(mode: RenderMode): ActiveSeason | null {
  if (mode.seasonOff) return null;
  return activeSeason(chinaToday());
}
