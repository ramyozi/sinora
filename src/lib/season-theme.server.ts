import "server-only";
import { cookies } from "next/headers";
import { activeSeason, SEASON_COOKIE, type ActiveSeason } from "./season-theme";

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
export async function getSeason(): Promise<ActiveSeason | null> {
  if ((await cookies()).get(SEASON_COOKIE)?.value === "off") return null;
  return activeSeason(chinaToday());
}

export async function isSeasonDisabled(): Promise<boolean> {
  return (await cookies()).get(SEASON_COOKIE)?.value === "off";
}
