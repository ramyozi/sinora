import { NextResponse, type NextRequest } from "next/server";
import {
  safeNextPath,
  UI_COOKIE,
  UI_COOKIE_MAX_AGE,
  UI_INVITE_COOKIE,
} from "@/lib/ui-version";

// Bascule d'interface : /api/ui?v=v2&next=/fr/destinations pose le cookie de
// la bêta, v=v1 le retire. Renvoie toujours sur une page du site.
export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const version = searchParams.get("v");
  const target = new URL(safeNextPath(searchParams.get("next")), request.url);
  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", "no-store");

  if (version === "v2") {
    response.cookies.set(UI_COOKIE, "v2", {
      path: "/",
      maxAge: UI_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
  } else if (version === "v1") {
    response.cookies.delete(UI_COOKIE);
    // Revenu de la bêta : inutile de la lui reproposer en bandeau.
    response.cookies.set(UI_INVITE_COOKIE, "off", {
      path: "/",
      maxAge: UI_COOKIE_MAX_AGE,
      sameSite: "lax",
    });
  }
  return response;
}
