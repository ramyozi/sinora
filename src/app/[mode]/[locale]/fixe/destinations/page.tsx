import { DEFAULT_VIEW } from "@/lib/list-view/views";
import { renderDestinationsList } from "../../destinations/(list)/list-page";

export { generateMetadata } from "../../destinations/(list)/list-page";

// Version fixe de la liste, sans filtre ni affichage choisi : le proxy y
// envoie /destinations quand l'adresse n'a pas de paramètre et que le visiteur n'a
// pas retenu d'affichage. Elle est servie depuis le cache au lieu d'être
// recalculée à chaque visite. Dépend du jour : refaite au plus une fois par jour.
export const revalidate = 86400;

export default async function FixedDestinationsPage({
  params,
}: PageProps<"/[mode]/[locale]/fixe/destinations">) {
  return renderDestinationsList(params, {}, DEFAULT_VIEW.cities);
}
