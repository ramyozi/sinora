import "server-only";
import type { RenderMode } from "./render-mode";
import { activeSeason, chinaToday, type ActiveSeason } from "./season-theme";

export { chinaToday };

/** Thème de saison du jour, sauf si le visiteur l'a désactivé. */
export function getSeason(mode: RenderMode): ActiveSeason | null {
  if (mode.seasonOff) return null;
  return activeSeason(chinaToday());
}
