import "server-only";
import { cookies } from "next/headers";
import {
  parseUiCookie,
  UI_COOKIE,
  UI_INVITE_COOKIE,
  type UiVersion,
} from "./ui-version";

/** Interface choisie par le visiteur pour la requête en cours. */
export async function getUi(): Promise<UiVersion> {
  return parseUiCookie((await cookies()).get(UI_COOKIE)?.value);
}

/** Vrai si le visiteur a refermé l'invitation à essayer la bêta. */
export async function isUiInviteDismissed(): Promise<boolean> {
  return (await cookies()).get(UI_INVITE_COOKIE)?.value === "off";
}
