import {
  BedDouble,
  Coffee,
  Landmark,
  PartyPopper,
  StickyNote,
  TrainFront,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { DailyItemKind } from "@/features/travel-journal";

export const ITEM_KINDS: DailyItemKind[] = [
  "visit",
  "meal",
  "event",
  "transport",
  "lodging",
  "free",
  "other",
];

export const KIND_ICONS: Record<DailyItemKind, LucideIcon> = {
  transport: TrainFront,
  meal: Utensils,
  visit: Landmark,
  event: PartyPopper,
  lodging: BedDouble,
  free: Coffee,
  other: StickyNote,
};

export const KIND_TONES: Record<DailyItemKind, string> = {
  transport: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  meal: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  visit: "bg-accent/10 text-accent",
  event: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-400",
  lodging: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
  free: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-400",
  other: "bg-surface-muted text-muted",
};
