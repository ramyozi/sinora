import { cookies } from "next/headers";
import { pickView, viewCookie, type ListName, type ListView } from "./views";

/** Affichage d'une liste côté serveur : paramètre `view`, puis cookie. */
export async function getListView(
  list: ListName,
  fromUrl: unknown,
): Promise<ListView> {
  return pickView(
    list,
    fromUrl,
    (await cookies()).get(viewCookie(list))?.value,
  );
}
