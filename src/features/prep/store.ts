"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Cases cochées des checklists de préparation (bagages, calendrier avant le
// départ). Gardées sur l'appareil uniquement, comme le carnet.
export const PREP_STORAGE_KEY = "sinora.prep.v1";

export type ChecklistId = "packing" | "timeline";

interface PrepState {
  /** Identifiants cochés, de la forme « packing:powerbank ». */
  checked: Record<string, true>;
  toggle: (id: string) => void;
  resetList: (list: ChecklistId) => void;
}

export const usePrepStore = create<PrepState>()(
  persist(
    (set) => ({
      checked: {},
      toggle: (id) =>
        set((state) => {
          const checked = { ...state.checked };
          if (checked[id]) delete checked[id];
          else checked[id] = true;
          return { checked };
        }),
      resetList: (list) =>
        set((state) => ({
          checked: Object.fromEntries(
            Object.entries(state.checked).filter(
              ([id]) => !id.startsWith(`${list}:`),
            ),
          ) as Record<string, true>,
        })),
    }),
    {
      name: PREP_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export function checklistKey(list: ChecklistId, slug: string): string {
  return `${list}:${slug}`;
}
