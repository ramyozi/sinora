import "server-only";
import { cookies } from "next/headers";
import { parseUiCookie, UI_COOKIE, type UiVersion } from "./ui-version";

/** Interface choisie par le visiteur pour la requête en cours. */
export async function getUi(): Promise<UiVersion> {
  return parseUiCookie((await cookies()).get(UI_COOKIE)?.value);
}
