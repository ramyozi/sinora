// Relais des fichiers Wikimedia par le domaine du site.
//
// Une réécriture externe ne suffit pas : Vercel ne la met pas en cache et
// Wikimedia limite les requêtes anonymes venant de ses adresses (429). Ici,
// la requête s'identifie selon la politique de Wikimedia et la réponse est
// gardée un an par le CDN : chaque image n'est demandée qu'une fois.

export type WikimediaHost = "upload" | "thumb";

export const WIKIMEDIA_USER_AGENT =
  "Sinora/0.9 (https://sinora.ramzibenmansour.com; guide de voyage en Chine)";

const CACHED = "public, max-age=86400, s-maxage=31536000, immutable";

/** URL Wikimedia d'origine pour un chemin relayé, ou `null` s'il est refusé. */
export function wikimediaUpstream(
  segments: string[],
  host: WikimediaHost = "upload",
): string | null {
  if (segments.length < 4 || segments[0] !== "wikipedia") return null;
  if (segments.some((s) => s === "" || s === "." || s === "..")) return null;
  return `https://${host}.wikimedia.org/${segments.map(encodeURIComponent).join("/")}`;
}

export async function relayWikimedia(
  segments: string[],
  host: WikimediaHost = "upload",
): Promise<Response> {
  const upstream = wikimediaUpstream(segments, host);
  if (!upstream) return new Response(null, { status: 404 });

  let response: Response | null = null;
  try {
    response = await fetch(upstream, {
      headers: { "User-Agent": WIKIMEDIA_USER_AGENT },
      cache: "no-store",
    });
  } catch {
    response = null;
  }

  if (response?.ok && response.body) {
    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type":
          response.headers.get("content-type") ?? "application/octet-stream",
        "Cache-Control": CACHED,
      },
    });
  }
  if (response?.status === 404) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "public, s-maxage=86400" },
    });
  }
  // Wikimedia indisponible ou limitant : le navigateur va chercher l'image à
  // la source plutôt que d'afficher un trou. La redirection est gardée une
  // heure par le CDN, pour ne pas relancer la fonction à chaque affichage
  // pendant que Wikimedia limite ; l'image sera relayée après.
  return new Response(null, {
    status: 302,
    headers: {
      Location: upstream,
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
