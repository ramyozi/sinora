import * as maplibregl from "maplibre-gl";
import type { MapOptions, RequestTransformFunction } from "maplibre-gl";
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
  map: maplibregl.Map,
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

/** Chemin du worker MapLibre, copié dans public/ au build (voir scripts/). */
export const MAP_WORKER_PATH = "/maplibre/maplibre-gl-worker.mjs";

let workerConfigured = false;

/**
 * MapLibre 6 est distribué en ESM : avec un bundler, l'URL du worker doit être
 * fournie. Il est servi par le domaine du site, comme le reste de la carte.
 */
function configureWorker(): void {
  if (workerConfigured) return;
  maplibregl.setWorkerUrl(
    `${window.location.origin}${MAP_WORKER_PATH}?v=${maplibregl.getVersion()}`,
  );
  workerConfigured = true;
}

/**
 * Crée une carte avec le fond et les requêtes du site, et surveille son
 * chargement. Sans WebGL2, MapLibre 6 lève une erreur dès le constructeur :
 * `onFail` est alors appelé et la fonction renvoie null.
 */
export function createMap(
  options: Omit<MapOptions, "style" | "transformRequest">,
  onFail: () => void,
): { map: maplibregl.Map; stopWatch: () => void } | null {
  configureWorker();
  let map: maplibregl.Map;
  try {
    map = new maplibregl.Map({
      ...options,
      style: mapStyleUrl(),
      transformRequest: mapTransformRequest,
    });
  } catch {
    queueMicrotask(onFail);
    return null;
  }
  return { map, stopWatch: watchMapLoad(map, onFail) };
}
