import { DEFAULT_VIEW } from "@/lib/list-view/views";
import { renderActivitiesList } from "../../activites/(list)/list-page";

export { generateMetadata } from "../../activites/(list)/list-page";

// Version fixe de la liste, sans filtre ni affichage choisi : le proxy y
// envoie /activites quand l'adresse n'a pas de paramètre et que le visiteur n'a
// pas retenu d'affichage. Elle est servie depuis le cache au lieu d'être
// recalculée à chaque visite. Rien ne dépend du jour : gardée jusqu'au prochain déploiement.
export const revalidate = false;

export default async function FixedActivitiesPage({
  params,
}: PageProps<"/[mode]/[locale]/fixe/activites">) {
  return renderActivitiesList(params, {}, DEFAULT_VIEW.activities);
}
