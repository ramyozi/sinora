import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, locales } from "@/i18n/config";
import { parseUiParam, UI_COOKIE, UI_COOKIE_MAX_AGE } from "@/lib/ui-version";
import {
  modeFromCookies,
  modeSegment,
  parseModeSegment,
} from "@/lib/render-mode";
import { SEASON_COOKIE } from "@/lib/season-cookie";
import { chinaToday } from "@/lib/season-theme";
import { viewCookie, type ListName } from "@/lib/list-view/views";

const LOCALE_COOKIE = "NEXT_LOCALE";

// Détermine la langue : cookie en priorité, sinon en-tête Accept-Language.
function resolveLocale(request: NextRequest): string {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookie && isLocale(cookie)) return cookie;

  const accept = request.headers.get("accept-language");
  if (accept) {
    const ranked = accept
      .split(",")
      .map((part) => part.split(";")[0].trim().toLowerCase().split("-")[0]);
    const match = ranked.find((lang) => isLocale(lang));
    if (match) return match;
  }
  return defaultLocale;
}

// Lien `?ui=v1` (ou `?ui=beta`) : pose le choix d'interface puis recharge la
// même page sans le paramètre.
function switchUi(request: NextRequest): NextResponse | null {
  const version = parseUiParam(request.nextUrl.searchParams.get("ui"));
  if (!version) return null;
  const url = request.nextUrl.clone();
  url.searchParams.delete("ui");
  const response = NextResponse.redirect(url);
  if (version === "v1") {
    response.cookies.set(UI_COOKIE, "v1", {
      path: "/",
      maxAge: UI_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
  } else {
    response.cookies.delete(UI_COOKIE);
  }
  return response;
}

/** Listes qui ont une version fixe, servie depuis le cache. */
const FIXED_LISTS: Record<string, ListName> = {
  activites: "activities",
  destinations: "cities",
};

/**
 * Chemin de la version fixe d'une liste (/fr/activites devient
 * /fr/fixe/activites) quand l'adresse n'a aucun paramètre et que le visiteur
 * n'a pas retenu d'affichage. Sinon la liste normale, calculée à la visite.
 */
function fixedListPath(request: NextRequest): string | null {
  if (request.nextUrl.search) return null;
  const match = /^\/([a-z]{2})\/(activites|destinations)$/.exec(
    request.nextUrl.pathname,
  );
  if (!match) return null;
  const list = FIXED_LISTS[match[2]];
  if (request.cookies.has(viewCookie(list))) return null;
  return `/${match[1]}/fixe/${match[2]}`;
}

export function proxy(request: NextRequest) {
  const switched = switchUi(request);
  if (switched) return switched;

  const { pathname } = request.nextUrl;

  // Adresse interne déjà préfixée (image de partage, appel réécrit) : on la
  // laisse passer telle quelle.
  if (parseModeSegment(pathname.split("/")[1] ?? "")) return;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) {
    // Les réglages du visiteur choisissent la version en cache de la page
    // (voir lib/render-mode.ts). L'adresse affichée ne change pas.
    const mode = modeFromCookies(
      {
        ui: request.cookies.get(UI_COOKIE)?.value,
        season: request.cookies.get(SEASON_COOKIE)?.value,
        theme: request.cookies.get("theme")?.value,
      },
      chinaToday(),
    );
    const url = request.nextUrl.clone();
    const fixed = mode.ui === "v2" ? fixedListPath(request) : null;
    url.pathname = `/${modeSegment(mode)}${fixed ?? pathname}`;
    return NextResponse.rewrite(url);
  }

  const locale = resolveLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // On ignore les fichiers internes, l'API et les assets statiques. Les routes
  // App Router sans extension generees par Next.js (apple-icon, opengraph,
  // twitter) doivent etre listees explicitement pour ne pas etre redirigees
  // vers /{locale}/...
  matcher: [
    "/((?!_next|api|media|apple-icon|opengraph-image|twitter-image|.*\\..*).*)",
  ],
};
