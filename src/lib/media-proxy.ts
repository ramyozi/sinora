// Ressources tierces servies par le domaine du site.
//
// Wikimedia est bloqué en Chine continentale et les autres hôtes y sont lents
// ou incertains. Le navigateur ne les contacte donc jamais directement : il
// demande /media/..., que Vercel relaie vers l'hôte d'origine et garde en
// cache (voir next.config.ts).

export interface MediaProxy {
  /** Préfixe servi par le site. */
  path: string;
  /** Origine relayée, avec la barre finale. */
  origin: string;
  /** Durée de cache CDN, en secondes. */
  cdnMaxAge: number;
  /**
   * `route` : servi par une route du site (voir src/app/media/) au lieu d'une
   * réécriture externe.
   */
  via?: "rewrite" | "route";
}

const DAY = 86_400;

export const MEDIA_PROXIES: readonly MediaProxy[] = [
  // Fichiers et vignettes : l'URL change quand le fichier change.
  {
    path: "/media/wikimedia/",
    origin: "https://upload.wikimedia.org/",
    cdnMaxAge: 365 * DAY,
    via: "route",
  },
  {
    path: "/media/wikimedia-thumb/",
    origin: "https://thumb.wikimedia.org/",
    cdnMaxAge: 365 * DAY,
    via: "route",
  },
  {
    path: "/media/icons/",
    origin: "https://cdn.simpleicons.org/",
    cdnMaxAge: 30 * DAY,
  },
  // Style, tuiles, polices et icônes des cartes, mis à jour chaque semaine.
  {
    path: "/media/map/",
    origin: "https://tiles.openfreemap.org/",
    cdnMaxAge: DAY,
  },
];

/** Réécrit une URL tierce connue en chemin servi par le site. */
export function throughSite(url: string): string {
  for (const proxy of MEDIA_PROXIES) {
    if (url.startsWith(proxy.origin)) {
      return proxy.path + url.slice(proxy.origin.length);
    }
  }
  return url;
}
