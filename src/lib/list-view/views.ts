// Façons d'afficher une liste de la bêta. Trois sont communes à toutes les
// listes (liste à vignettes, grille de photos, liste compacte sans image) ;
// la quatrième dépend de ce qu'on liste : une carte pour les lieux, un
// calendrier pour l'agenda.

export type ListView = "list" | "grid" | "compact" | "map" | "calendar";
export type ListName = "cities" | "events" | "activities";

export const LIST_VIEWS: Record<ListName, readonly ListView[]> = {
  cities: ["list", "grid", "compact", "map"],
  events: ["list", "grid", "compact", "calendar"],
  activities: ["list", "grid", "compact", "map"],
};

/** Affichage proposé tant que rien n'est choisi : la carte pour les villes. */
export const DEFAULT_VIEW: Record<ListName, ListView> = {
  cities: "map",
  events: "list",
  activities: "list",
};

/** Nom du cookie qui retient l'affichage choisi pour une liste. */
export function viewCookie(list: ListName): string {
  return `sinora-view-${list}`;
}

/**
 * Affichage à utiliser : celui de l'URL s'il est valable, sinon celui retenu
 * dans le cookie, sinon celui proposé par défaut pour cette liste.
 */
export function pickView(
  list: ListName,
  fromUrl: unknown,
  fromCookie: unknown,
): ListView {
  const allowed = LIST_VIEWS[list];
  for (const v of [fromUrl, fromCookie]) {
    if (typeof v === "string" && (allowed as readonly string[]).includes(v)) {
      return v as ListView;
    }
  }
  return DEFAULT_VIEW[list];
}

/** Écrit le choix dans un cookie d'un an, lisible par le serveur. */
export function rememberView(list: ListName, view: ListView): void {
  document.cookie = `${viewCookie(list)}=${view}; path=/; max-age=31536000; samesite=lax`;
}
