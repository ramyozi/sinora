import { parseUiCookie, type UiVersion } from "./ui-version";

// ============================================================================
// Mode d'affichage dans l'adresse interne
// ----------------------------------------------------------------------------
// Les réglages du visiteur (interface, habillage des fêtes, thème) vivaient
// dans des cookies lus par le serveur à chaque page : aucune page ne pouvait
// alors être mise en cache, et chaque visite, robots compris, refaisait tout
// le rendu. Le proxy lit désormais ces cookies et réécrit l'adresse vers
// /<mode>/<langue>/... : chaque combinaison de réglages a sa propre version
// en cache. Le visiteur ne voit jamais ce préfixe.
// ============================================================================

export type ThemeChoice = "light" | "dark";

export interface RenderMode {
  ui: UiVersion;
  /** Habillage des fêtes coupé par le visiteur (nouvelle interface). */
  seasonOff: boolean;
  /** Thème choisi ; sans choix, le navigateur décide avant l'affichage. */
  theme?: ThemeChoice;
}

export const DEFAULT_MODE: RenderMode = { ui: "v2", seasonOff: false };

/** Mode vers segment d'adresse : « v2 », « v2-calme-sombre », « v1-clair »... */
export function modeSegment(mode: RenderMode): string {
  const parts: string[] = [mode.ui];
  if (mode.ui === "v2" && mode.seasonOff) parts.push("calme");
  if (mode.theme) parts.push(mode.theme === "dark" ? "sombre" : "clair");
  return parts.join("-");
}

/** Segment d'adresse vers mode, ou `null` s'il n'en est pas un. */
export function parseModeSegment(segment: string): RenderMode | null {
  const match = /^(v1|v2)(-calme)?(-(sombre|clair))?$/.exec(segment);
  if (!match) return null;
  const ui = match[1] as UiVersion;
  if (ui === "v1" && match[2]) return null;
  return {
    ui,
    seasonOff: Boolean(match[2]),
    ...(match[4] && { theme: match[4] === "sombre" ? "dark" : "light" }),
  };
}

/** Tous les segments possibles, pour valider l'adresse. */
export const MODE_SEGMENTS: string[] = (["v1", "v2"] as const).flatMap((ui) =>
  (ui === "v2" ? [false, true] : [false]).flatMap((seasonOff) =>
    ([undefined, "light", "dark"] as const).map((theme) =>
      modeSegment({ ui, seasonOff, ...(theme && { theme }) }),
    ),
  ),
);

/** Mode d'un visiteur d'après ses cookies. */
export function modeFromCookies(cookies: {
  ui?: string;
  season?: string;
  theme?: string;
}): RenderMode {
  const theme =
    cookies.theme === "dark" || cookies.theme === "light"
      ? cookies.theme
      : undefined;
  return {
    ui: parseUiCookie(cookies.ui),
    seasonOff: cookies.season === "off",
    ...(theme && { theme }),
  };
}

/** Mode d'une page d'après ses paramètres (segment absent ou faux : défaut). */
export async function modeOf(
  params: Promise<{ mode: string }> | { mode: string },
): Promise<RenderMode> {
  const { mode } = await params;
  return parseModeSegment(mode) ?? DEFAULT_MODE;
}

/** Interface d'une page d'après ses paramètres. */
export async function uiOf(
  params: Promise<{ mode: string }> | { mode: string },
): Promise<UiVersion> {
  return (await modeOf(params)).ui;
}
