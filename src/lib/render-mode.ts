import { activeSeason, SEASON_KEYS, type SeasonKey } from "./season-theme";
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
//
// La fête du moment fait aussi partie du segment : le proxy la choisit
// d'après la date. Les pages n'ont donc plus besoin d'être refaites chaque
// jour pour changer d'habillage, la nouvelle fête arrive avec un nouveau
// segment, donc une nouvelle version en cache.
// ============================================================================

export type ThemeChoice = "light" | "dark";

export interface RenderMode {
  ui: UiVersion;
  /** Habillage des fêtes coupé par le visiteur (nouvelle interface). */
  seasonOff: boolean;
  /** Fête en cours, choisie par le proxy (nouvelle interface, habillage actif). */
  season?: SeasonKey;
  /** Thème choisi ; sans choix, le navigateur décide avant l'affichage. */
  theme?: ThemeChoice;
}

export const DEFAULT_MODE: RenderMode = { ui: "v2", seasonOff: false };

/** Mode vers segment d'adresse : « v2 », « v2-calme-sombre », « v1-clair »... */
export function modeSegment(mode: RenderMode): string {
  const parts: string[] = [mode.ui];
  if (mode.ui === "v2" && mode.seasonOff) parts.push("calme");
  else if (mode.ui === "v2" && mode.season) parts.push(mode.season);
  if (mode.theme) parts.push(mode.theme === "dark" ? "sombre" : "clair");
  return parts.join("-");
}

const SEGMENT = new RegExp(
  `^(v1|v2)(-(calme|${SEASON_KEYS.join("|")}))?(-(sombre|clair))?$`,
);

/** Segment d'adresse vers mode, ou `null` s'il n'en est pas un. */
export function parseModeSegment(segment: string): RenderMode | null {
  const match = SEGMENT.exec(segment);
  if (!match) return null;
  const ui = match[1] as UiVersion;
  const middle = match[3];
  if (ui === "v1" && middle) return null;
  return {
    ui,
    seasonOff: middle === "calme",
    ...(middle && middle !== "calme" && { season: middle as SeasonKey }),
    ...(match[5] && { theme: match[5] === "sombre" ? "dark" : "light" }),
  };
}

/** Tous les segments possibles, pour valider l'adresse. */
const V2_VARIANTS: Pick<RenderMode, "seasonOff" | "season">[] = [
  { seasonOff: false },
  { seasonOff: true },
  ...SEASON_KEYS.map((season) => ({ seasonOff: false, season })),
];

export const MODE_SEGMENTS: string[] = (["v1", "v2"] as const).flatMap((ui) =>
  (ui === "v2" ? V2_VARIANTS : [{ seasonOff: false }]).flatMap((variant) =>
    ([undefined, "light", "dark"] as const).map((theme) =>
      modeSegment({ ui, ...variant, ...(theme && { theme }) }),
    ),
  ),
);

/**
 * Mode d'un visiteur d'après ses cookies et le jour (yyyy-mm-dd, en Chine).
 * Sans jour, aucune fête n'est retenue.
 */
export function modeFromCookies(
  cookies: {
    ui?: string;
    season?: string;
    theme?: string;
  },
  today?: string,
): RenderMode {
  const theme =
    cookies.theme === "dark" || cookies.theme === "light"
      ? cookies.theme
      : undefined;
  const ui = parseUiCookie(cookies.ui);
  const seasonOff = cookies.season === "off";
  const season =
    ui === "v2" && !seasonOff && today
      ? activeSeason(today)?.def.key
      : undefined;
  return {
    ui,
    seasonOff,
    ...(season && { season }),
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
