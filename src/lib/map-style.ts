import type { RequestTransformFunction } from "maplibre-gl";
import { throughSite } from "./media-proxy";

// Fond de carte OpenFreeMap, servi par le domaine du site : le style
// référence des tuiles, polices et icônes en URL absolues, que
// `mapTransformRequest` redirige elles aussi vers /media/map/.

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/positron";

function absolute(path: string): string {
  return path.startsWith("/") ? `${window.location.origin}${path}` : path;
}

/** URL du style de carte, à appeler côté navigateur. */
export function mapStyleUrl(): string {
  return absolute(throughSite(OPENFREEMAP_STYLE));
}

/** Fait passer toutes les requêtes de la carte par le domaine du site. */
export const mapTransformRequest: RequestTransformFunction = (url) => ({
  url: absolute(throughSite(url)),
});

/**
 * Surveille le chargement d'une carte : `onFail` est appelé si le style ou
 * les tuiles échouent avant le premier rendu complet, ou si rien n'est chargé
 * au bout de `timeoutMs`. Renvoie une fonction de nettoyage.
 */
export function watchMapLoad(
  map: import("maplibre-gl").Map,
  onFail: () => void,
  timeoutMs = 15_000,
): () => void {
  let loaded = false;
  const timer = window.setTimeout(() => {
    if (!loaded) onFail();
  }, timeoutMs);
  map.once("load", () => {
    loaded = true;
    window.clearTimeout(timer);
  });
  map.on("error", () => {
    if (!loaded) onFail();
  });
  return () => window.clearTimeout(timer);
}
