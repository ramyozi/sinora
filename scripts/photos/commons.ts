// Petits outils partagés par les scripts de photos : appels aux API Wikimedia
// avec un User-Agent identifiable et des reprises quand le service sature.

export const UA =
  "Sinora/1.0 (https://sinora.ramzibenmansour.com; github.com/ramyozi/sinora)";
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function mediawiki<T>(
  host: string,
  params: Record<string, string>,
): Promise<T> {
  // POST : les listes de titres dépassent vite la longueur permise d'une URL.
  const url = `https://${host}/w/api.php`;
  const body = new URLSearchParams({
    format: "json",
    formatversion: "2",
    maxlag: "5",
    ...params,
  });
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    }).catch(() => null);
    if (res?.ok) {
      const json = (await res.json()) as T & { error?: { code?: string } };
      if (json.error?.code !== "maxlag") return json;
    }
    await sleep(2000 * (attempt + 1));
  }
  throw new Error(
    `Wikimedia injoignable : ${url} ${body.toString().slice(0, 200)}`,
  );
}

export interface FileInfo {
  url: string;
  page: string;
  width: number;
  height: number;
  license: string;
  artist: string;
  thumb?: string;
}

interface ImageInfoResponse {
  query?: {
    pages?: {
      title: string;
      missing?: boolean;
      imageinfo?: {
        url: string;
        descriptionurl: string;
        width: number;
        height: number;
        thumburl?: string;
        extmetadata?: Record<string, { value?: string }>;
      }[];
    }[];
  };
}

const strip = (html = "") => html.replace(/<[^>]+>/g, "").trim();

/** Licences libres acceptées pour une photo affichée sur le site. */
export function isFreeLicense(license: string): boolean {
  return /^(CC BY(-SA)? [\d.]+|CC0|Public domain|PD\b)/i.test(license.trim());
}

/** URL, taille, licence et auteur de fichiers Commons, par lots de 50. */
export async function commonsFileInfo(
  titles: string[],
  thumbWidth?: number,
): Promise<Map<string, FileInfo>> {
  const out = new Map<string, FileInfo>();
  const unique = [...new Set(titles)];
  for (let i = 0; i < unique.length; i += 50) {
    const json = await mediawiki<ImageInfoResponse>("commons.wikimedia.org", {
      action: "query",
      prop: "imageinfo",
      iiprop: "url|size|extmetadata",
      iiextmetadatafilter: "LicenseShortName|Artist",
      ...(thumbWidth ? { iiurlwidth: String(thumbWidth) } : {}),
      titles: unique.slice(i, i + 50).join("|"),
    });
    for (const p of json.query?.pages ?? []) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      out.set(p.title, {
        url: ii.url,
        page: ii.descriptionurl,
        width: ii.width,
        height: ii.height,
        license: strip(ii.extmetadata?.LicenseShortName?.value),
        artist: strip(ii.extmetadata?.Artist?.value).slice(0, 120),
        thumb: ii.thumburl,
      });
    }
    await sleep(300);
  }
  return out;
}
