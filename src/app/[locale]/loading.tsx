// Skeleton minimal pendant le chargement d'une page localisee.
// L'animation respecte prefers-reduced-motion via la regle globals.css.
export default function Loading() {
  return (
    // Hauteur minimale d'un écran : le pied de page reste hors de la vue
    // pendant le chargement et ne saute pas quand le contenu arrive.
    <div className="mx-auto min-h-dvh w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <div className="bg-surface-muted h-8 w-64 max-w-full animate-pulse rounded-md" />
      <div className="bg-surface-muted mt-3 h-4 w-full max-w-xl animate-pulse rounded-md" />
      <div className="bg-surface-muted mt-2 h-4 w-1/2 max-w-md animate-pulse rounded-md" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-card border-border bg-surface-muted h-56 animate-pulse border"
          />
        ))}
      </div>
    </div>
  );
}
