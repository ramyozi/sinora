/**
 * Pastille posee sur une photo : on garde la couleur du texte de la
 * categorie mais sur un fond opaque, lisible quelle que soit l'image.
 */
export function onImageBadge(colorClasses: string): string {
  const text = colorClasses
    .split(/\s+/)
    .filter((c) => /^(dark:)?text-/.test(c))
    .join(" ");
  return `bg-background/90 backdrop-blur ${text}`;
}
