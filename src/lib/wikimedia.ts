// Vignettes Wikimedia : les fichiers originaux pesent souvent plusieurs Mo et
// Wikimedia limite leur chargement direct (erreurs 429). On demande une
// vignette a une largeur standard, servie par son cache.

/** Largeurs de vignettes pre-generees par Wikimedia. */
export const WIKIMEDIA_WIDTHS = [330, 500, 960, 1280, 1920] as const;
export type WikimediaWidth = (typeof WIKIMEDIA_WIDTHS)[number];

const UPLOAD =
  /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/([^/]+)\/(thumb\/)?([0-9a-f])\/([0-9a-f]{2})\/([^/?#]+)(?:\/[^/?#]+)?/i;
const FILE_PATH =
  /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?#]+)/i;

/**
 * Retourne l'URL d'une vignette de `width` pixels pour une image Wikimedia.
 * Les URL d'autres domaines, les formats sans vignette simple (TIFF, PDF) et
 * les images deja plus petites que la largeur demandee sont rendues telles
 * quelles (sans parametres de suivi).
 */
export function wikimediaThumb(
  url: string,
  width: WikimediaWidth,
  originalWidth?: number,
): string {
  const filePath = url.match(FILE_PATH);
  if (filePath) {
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${filePath[1]}?width=${width}`;
  }
  const m = url.match(UPLOAD);
  if (!m) return url;
  const [, host, project, , a, ab, file] = m;
  const original = `https://upload.wikimedia.org/wikipedia/${project}/${a}/${ab}/${file}`;
  if (originalWidth !== undefined && originalWidth <= width) return original;
  const ext = file.split(".").pop()?.toLowerCase() ?? "";
  if (["tif", "tiff", "pdf", "djvu", "webm", "ogv"].includes(ext)) {
    return original;
  }
  const suffix = ext === "svg" ? ".png" : "";
  return `https://${host}.wikimedia.org/wikipedia/${project}/thumb/${a}/${ab}/${file}/${width}px-${file}${suffix}`;
}
