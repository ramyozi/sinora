import { md5 } from "./md5";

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
  sourceUrl: string,
  width: WikimediaWidth,
  originalWidth?: number,
): string {
  let url = sourceUrl;
  const filePath = url.match(FILE_PATH);
  if (filePath) {
    // Special:FilePath redirige vers upload.wikimedia.org : on calcule
    // directement le chemin du fichier pour éviter la redirection, qui ferait
    // sortir le navigateur du domaine du site.
    url = commonsFileOriginal(decodeURIComponent(filePath[1]));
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

/** URL du fichier original Wikimedia Commons à partir de son nom. */
export function commonsFileOriginal(fileName: string): string {
  const clean = fileName
    .replace(/^File:/i, "")
    .trim()
    .replace(/ /g, "_");
  const name = clean.charAt(0).toUpperCase() + clean.slice(1);
  const hash = md5(name);
  return `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${encodeURIComponent(name)}`;
}

/**
 * Pour une vignette Wikimedia, l'URL du fichier original (repli quand la
 * vignette demandée dépasse la taille de l'image). `null` sinon.
 */
export function wikimediaOriginal(url: string): string | null {
  const m = url.match(UPLOAD);
  if (!m || !m[3]) return null;
  const [, , project, , a, ab, file] = m;
  return `https://upload.wikimedia.org/wikipedia/${project}/${a}/${ab}/${file}`;
}

/**
 * Faux pour les images qui ne sont pas des photos : cartes, logos, emblèmes,
 * schémas (souvent en SVG ou GIF). Une carte n'a pas sa place en vignette.
 */
export function isPhotoUrl(url: string): boolean {
  let name = url.split("?")[0].split("/").pop() ?? "";
  try {
    name = decodeURIComponent(name);
  } catch {
    // Nom mal encodé : on le garde tel quel.
  }
  if (/\.(svg|gif)$/i.test(name)) return false;
  return !/((^|[_\-\s.(])(map|maps|locator|karte|carte|logo|emblem|relief|blank)([_\-\s.)]|$))|map\d{4}|logo|location_map|國徽|国徽/i.test(
    name.replace(/\.[a-z0-9]+$/i, ""),
  );
}
