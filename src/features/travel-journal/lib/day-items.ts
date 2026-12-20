import type { DailyItem } from "../types/daily";

// Helpers d'ordre des items d'une journee. L'ordre affiche est le champ
// `order` ; l'heure sert seulement a placer un item a l'ajout ou quand elle
// change. Un item sans heure se place en fin de journee.

/** Items d'une journee, dans l'ordre d'affichage. */
export function itemsOfDay(items: DailyItem[], dayId: string): DailyItem[] {
  return items
    .filter((i) => i.dayId === dayId)
    .sort((a, b) => a.order - b.order);
}

/** Renumerote 0..n-1 les items d'une journee en conservant leur ordre. */
export function reindexDay(items: DailyItem[], dayId: string): DailyItem[] {
  const ordered = itemsOfDay(items, dayId);
  const orderById = new Map(ordered.map((i, idx) => [i.id, idx]));
  return items.map((i) =>
    orderById.has(i.id) ? { ...i, order: orderById.get(i.id)! } : i,
  );
}

/**
 * Insere `item` dans sa journee : avant le premier item dont l'heure est
 * posterieure, sinon a la fin. Retourne la liste complete renumerotee.
 */
export function insertChronologically(
  items: DailyItem[],
  item: DailyItem,
): DailyItem[] {
  const day = itemsOfDay(items, item.dayId);
  let index = day.length;
  if (item.startTime) {
    const after = day.findIndex(
      (i) => i.startTime != null && i.startTime > item.startTime!,
    );
    if (after !== -1) index = after;
  }
  const ordered = [...day.slice(0, index), item, ...day.slice(index)];
  const orderById = new Map(ordered.map((i, idx) => [i.id, idx]));
  const others = items.filter((i) => i.dayId !== item.dayId);
  return [
    ...others,
    ...ordered.map((i) => ({ ...i, order: orderById.get(i.id)! })),
  ];
}
