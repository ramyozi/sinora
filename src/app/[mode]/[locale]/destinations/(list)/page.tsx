import { renderDestinationsList } from "./list-page";

export { generateMetadata } from "./list-page";

export default async function DestinationsPage({
  params,
  searchParams,
}: PageProps<"/[mode]/[locale]/destinations">) {
  return renderDestinationsList(params, await searchParams);
}
