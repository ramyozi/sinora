import { cn } from "@/lib/cn";

// Rangée de cartes : carrousel horizontal sur téléphone (les cartes défilent
// au doigt, la suivante dépasse pour montrer qu'il y en a d'autres), grille
// classique à partir de la tablette. Évite d'empiler six grandes cartes sur
// toute la hauteur d'un écran mobile.
export function Rail({
  children,
  className,
  item = "[&>*]:w-[78%]",
  cols = "lg:grid-cols-3",
  label,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  /** Élément rendu (liste quand les cartes forment une suite). */
  as?: "div" | "ul" | "ol";
  className?: string;
  /** Largeur d'une carte sur mobile (sélecteur enfant Tailwind). */
  item?: string;
  /** Colonnes de la grille à partir de lg. */
  cols?: string;
  /** Nom accessible de la rangée quand elle défile. */
  label?: string;
}) {
  return (
    <Tag
      data-rail=""
      role={label ? "region" : undefined}
      aria-label={label}
      // Une rangée qui défile doit être atteignable au clavier, même quand
      // elle ne contient que des images.
      tabIndex={label ? 0 : undefined}
      className={cn(
        // Mobile : déborde jusqu'aux bords de l'écran (marge du Container).
        "-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 pb-2 [&::-webkit-scrollbar]:hidden",
        "[&>*]:shrink-0 [&>*]:snap-start",
        "focus-visible:ring-accent rounded-sm focus-visible:ring-2 focus-visible:outline-none",
        item,
        // Tablette et plus : grille.
        "sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 sm:[&>*]:w-auto",
        cols,
        className,
      )}
    >
      {children}
    </Tag>
  );
}
