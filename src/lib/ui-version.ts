// Choix de l'interface : l'actuelle (v1) par défaut, la bêta 2.0 (v2) sur
// demande du visiteur. Le choix vit dans un cookie lu par le serveur.

export type UiVersion = "v1" | "v2";

export const UI_COOKIE = "sinora-ui";
/** Invitation à essayer la bêta refermée par le visiteur. */
/** Ancien cookie de l'invitation refermable, effacé au retour de la bêta. */
export const UI_INVITE_COOKIE = "sinora-ui-invite";
export const UI_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Valeur du cookie vers une version, v1 si absente ou inconnue. */
export function parseUiCookie(value: string | undefined): UiVersion {
  return value === "v2" ? "v2" : "v1";
}

/**
 * Valeur d'un paramètre `?ui=` vers une version. `beta` et `v2` activent la
 * bêta, `v1` et `classic` la retirent, le reste est ignoré.
 */
export function parseUiParam(value: string | null): UiVersion | null {
  if (value === "beta" || value === "v2") return "v2";
  if (value === "v1" || value === "classic") return "v1";
  return null;
}

/**
 * Chemin de retour sûr : interne au site, jamais une autre origine
 * (`//exemple.com`, `/\exemple.com`, schéma explicite).
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/")) return "/";
  if (next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next;
}

/** Lien qui bascule vers une version puis revient sur `next`. */
export function uiSwitchHref(version: UiVersion, next: string): string {
  return `/api/ui?v=${version}&next=${encodeURIComponent(safeNextPath(next))}`;
}
