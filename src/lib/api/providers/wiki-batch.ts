import "server-only";
import { fetchJson } from "../fetch-json";

// Regroupe les recherches d'images Wikipédia : une page qui affiche 150
// événements lançait 150 appels en parallèle et Wikipédia répondait 429.
// L'API « action » accepte jusqu'à 50 titres par appel.

const API = "https://en.wikipedia.org/w/api.php";
export const WIKI_BATCH_SIZE = 50;
/** Attente avant l'envoi, pour réunir les demandes d'un même rendu. */
const GATHER_MS = 15;
/** Lots envoyés en même temps au plus. */
const MAX_PARALLEL = 2;

export interface WikiPageImage {
  source: string;
  width: number;
  height: number;
  articleUrl: string;
}

interface QueryResponse {
  query?: {
    normalized?: { from: string; to: string }[];
    redirects?: { from: string; to: string }[];
    pages?: {
      title: string;
      missing?: boolean;
      invalid?: boolean;
      fullurl?: string;
      original?: { source: string; width: number; height: number };
    }[];
  };
}

export function batchUrl(titles: string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages|info",
    inprop: "url",
    piprop: "original",
    titles: titles.join("|"),
  });
  return `${API}?${params.toString()}`;
}

/**
 * Associe chaque titre demandé à l'image de sa page, en suivant la
 * normalisation (casse, espaces) et les redirections. `null` : page
 * inexistante ou sans image libre.
 */
export function parseBatch(
  titles: string[],
  data: QueryResponse,
): Map<string, WikiPageImage | null> {
  const query = data.query ?? {};
  const rename = new Map<string, string>();
  for (const { from, to } of query.normalized ?? []) rename.set(from, to);
  const redirect = new Map<string, string>();
  for (const { from, to } of query.redirects ?? []) redirect.set(from, to);
  const pages = new Map((query.pages ?? []).map((p) => [p.title, p]));

  const result = new Map<string, WikiPageImage | null>();
  for (const title of titles) {
    let resolved = rename.get(title) ?? title;
    // Une redirection peut en suivre une autre ; on borne pour éviter une boucle.
    for (let i = 0; i < 3 && redirect.has(resolved); i++) {
      resolved = redirect.get(resolved)!;
    }
    const page = pages.get(resolved);
    if (!page || page.missing || page.invalid || !page.original) {
      result.set(title, null);
      continue;
    }
    result.set(title, {
      ...page.original,
      articleUrl:
        page.fullurl ??
        `https://en.wikipedia.org/wiki/${encodeURIComponent(resolved)}`,
    });
  }
  return result;
}

interface Pending {
  resolve: (value: WikiPageImage | null) => void;
  reject: (reason: unknown) => void;
}

const queue = new Map<string, Pending[]>();
let timer: ReturnType<typeof setTimeout> | null = null;

async function sendChunk(chunk: [string, Pending[]][]): Promise<void> {
  const titles = chunk.map(([title]) => title);
  try {
    const data = await fetchJson<QueryResponse>(batchUrl(titles), {
      retries: 1,
      timeoutMs: 10_000,
    });
    const images = parseBatch(titles, data);
    for (const [title, waiters] of chunk) {
      for (const w of waiters) w.resolve(images.get(title) ?? null);
    }
  } catch (error) {
    // Échec du lot : chaque demande échoue, rien n'est mis en cache.
    for (const [, waiters] of chunk) for (const w of waiters) w.reject(error);
  }
}

async function flush(): Promise<void> {
  timer = null;
  const entries = [...queue.entries()];
  queue.clear();
  const chunks: [string, Pending[]][][] = [];
  for (let i = 0; i < entries.length; i += WIKI_BATCH_SIZE) {
    chunks.push(entries.slice(i, i + WIKI_BATCH_SIZE));
  }
  for (let i = 0; i < chunks.length; i += MAX_PARALLEL) {
    await Promise.all(chunks.slice(i, i + MAX_PARALLEL).map(sendChunk));
  }
}

/** Image de la page `title`, demandée avec les autres titres du moment. */
export function loadPageImage(title: string): Promise<WikiPageImage | null> {
  return new Promise((resolve, reject) => {
    const waiters = queue.get(title);
    if (waiters) waiters.push({ resolve, reject });
    else queue.set(title, [{ resolve, reject }]);
    timer ??= setTimeout(() => void flush(), GATHER_MS);
  });
}
