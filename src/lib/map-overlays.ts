import type { StyleSpecification } from "maplibre-gl";

/**
 * Au changement de fond, garde ce que la page a ajouté par-dessus (tracé
 * d'itinéraire, zones) : sources absentes du nouveau style et leurs couches.
 */
export function keepOverlays(
  previous: StyleSpecification | undefined,
  next: StyleSpecification,
): StyleSpecification {
  if (!previous) return next;
  const extraSources = Object.fromEntries(
    Object.entries(previous.sources).filter(([id]) => !(id in next.sources)),
  );
  const extraLayers = previous.layers.filter(
    (layer) => "source" in layer && layer.source in extraSources,
  );
  return {
    ...next,
    sources: { ...next.sources, ...extraSources },
    layers: [...next.layers, ...extraLayers],
  };
}
