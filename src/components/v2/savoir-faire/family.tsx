import {
  Brush,
  Leaf,
  PartyPopper,
  Soup,
  Trees,
  type LucideIcon,
} from "lucide-react";
import type { Family } from "@/data/savoir-faire";

/** Pictogramme de chaque famille, repris sur la carte, la liste et la fiche. */
export const FAMILY_ICON: Record<Family, LucideIcon> = {
  the: Leaf,
  artisanat: Brush,
  cuisine: Soup,
  fete: PartyPopper,
  nature: Trees,
};

/** Classe qui pose la couleur de la famille dans `--sf-c`. */
export function familyClass(family: Family): string {
  return `sf-f-${family}`;
}

export function FamilyIcon({
  family,
  className = "size-4",
}: {
  family: Family;
  className?: string;
}) {
  const Icon = FAMILY_ICON[family];
  return <Icon className={className} strokeWidth={2.2} aria-hidden />;
}
