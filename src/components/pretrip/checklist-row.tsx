"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

// Ligne cochable d'une checklist de préparation.
export function ChecklistRow({
  label,
  note,
  checked,
  onToggle,
  children,
}: {
  label: string;
  note?: string;
  checked: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
}) {
  return (
    <li>
      <label className="group hover:bg-surface-muted/70 -m-2 flex cursor-pointer items-start gap-3 rounded-xl p-2 transition-colors">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "peer-focus-visible:ring-accent mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:ring-2",
            checked
              ? "border-jade bg-jade text-white"
              : "border-border group-hover:text-muted text-transparent",
          )}
        >
          <Check className="size-3.5" />
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              "block text-sm transition-colors",
              checked ? "text-muted line-through" : "text-foreground",
            )}
          >
            {label}
          </span>
          {note && (
            <span className="text-muted mt-1 block text-xs">{note}</span>
          )}
          {children}
        </span>
      </label>
    </li>
  );
}

// Barre de progression d'une checklist.
export function ChecklistProgress({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-foreground font-medium">{label}</span>
        <span className="text-muted tabular-nums">
          {done}/{total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
        className="bg-surface-muted mt-2 h-2 overflow-hidden rounded-full"
      >
        <div
          className="bg-jade h-full rounded-full transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
