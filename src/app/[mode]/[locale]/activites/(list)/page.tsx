import { renderActivitiesList } from "./list-page";

export { generateMetadata } from "./list-page";

export default async function ActivitiesPage({
  params,
  searchParams,
}: PageProps<"/[mode]/[locale]/activites">) {
  return renderActivitiesList(params, await searchParams);
}
