import { notFound } from "next/navigation";

// Toute adresse inconnue sous une langue : la page 404 du site, dans la mise
// en page de la langue, plutôt que la page d'erreur brute du framework.
export default function UnknownPage() {
  notFound();
}
