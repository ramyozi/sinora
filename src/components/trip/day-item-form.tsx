"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { DailyItemKind } from "@/features/travel-journal";
import { ITEM_KINDS } from "./item-kinds";

export interface ItemDraft {
  label: string;
  kind: DailyItemKind;
  startTime: string | null;
  endTime: string | null;
  note: string;
}

interface Props {
  dict: Dictionary;
  initial?: ItemDraft;
  onSubmit: (draft: ItemDraft) => void;
  onCancel?: () => void;
}

const field =
  "h-9 rounded-lg border border-border bg-background px-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

// Formulaire d'item : sert a l'ajout (sans `initial`) et a l'edition.
export function DayItemForm({ dict, initial, onSubmit, onCancel }: Props) {
  const p = dict.journal.trip.plan;
  const [label, setLabel] = useState(initial?.label ?? "");
  const [kind, setKind] = useState<DailyItemKind>(initial?.kind ?? "visit");
  const [startTime, setStartTime] = useState(initial?.startTime ?? "");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const editing = Boolean(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim()) return;
    onSubmit({
      label: label.trim(),
      kind,
      startTime: startTime || null,
      endTime: endTime || null,
      note: note.trim(),
    });
    if (!editing) {
      setLabel("");
      setStartTime("");
      setEndTime("");
      setNote("");
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label className="min-w-0 flex-1 basis-48">
          <span className="sr-only">{p.itemPlaceholder}</span>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={p.itemPlaceholder}
            maxLength={120}
            autoFocus={editing}
            className={`${field} w-full`}
          />
        </label>
        <label>
          <span className="sr-only">{p.kind}</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as DailyItemKind)}
            className={field}
          >
            {ITEM_KINDS.map((k) => (
              <option key={k} value={k}>
                {p.kinds[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-muted flex items-center gap-1 text-xs">
          {p.time}
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={field}
          />
        </label>
        <label className="text-muted flex items-center gap-1 text-xs">
          {p.endTime}
          <input
            type="time"
            value={endTime}
            min={startTime || undefined}
            onChange={(e) => setEndTime(e.target.value)}
            className={field}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="min-w-0 flex-1 basis-48">
          <span className="sr-only">{p.note}</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={p.note}
            maxLength={240}
            className={`${field} w-full`}
          />
        </label>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-muted hover:text-foreground inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm"
          >
            <X className="size-4" />
            {p.cancel}
          </button>
        )}
        <button
          type="submit"
          disabled={!label.trim()}
          className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          {editing ? <Check className="size-4" /> : <Plus className="size-4" />}
          {editing ? p.save : p.addItem}
        </button>
      </div>
    </form>
  );
}
