// Signal global « une navigation est en cours ». Les liens internes le
// déclenchent d'eux-mêmes (voir NavProgress) ; les composants qui naviguent
// par router.push/replace l'appellent juste avant.

type Listener = (pending: boolean) => void;
const listeners = new Set<Listener>();

export function startNavProgress(): void {
  for (const l of listeners) l(true);
}

export function onNavProgress(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Vrai si un clic sur ce lien mène à une autre page du site dans le même
 * onglet (ni nouvel onglet, ni téléchargement, ni simple ancre).
 */
export function isInternalNavigation(
  anchor: { href: string; target: string; hasAttribute(n: string): boolean },
  event: {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    defaultPrevented: boolean;
  },
  current: { origin: string; pathname: string; search: string },
): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  let url: URL;
  try {
    url = new URL(anchor.href, current.origin);
  } catch {
    return false;
  }
  if (url.origin !== current.origin) return false;
  // Les échanges d'interface passent par une route API qui recharge tout.
  if (url.pathname.startsWith("/api/")) return false;
  return url.pathname !== current.pathname || url.search !== current.search;
}
