"use client";

import Link from "next/link";
import { CalendarDays, LayoutGrid, List, Map, Rows3 } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  LIST_VIEWS,
  rememberView,
  type ListName,
  type ListView,
} from "@/lib/list-view/views";
import { trackEvent } from "@/lib/analytics";

const ICONS: Record<ListView, typeof List> = {
  list: List,
  grid: LayoutGrid,
  compact: Rows3,
  map: Map,
  calendar: CalendarDays,
};

/**
 * Choix de l'affichage d'une liste. Le choix est retenu par liste dans un
 * cookie. Avec `onChange`, la liste change sur place ; avec `hrefs`, chaque
 * affichage est un lien (listes rendues côté serveur).
 */
export function ViewSwitch({
  list,
  current,
  labels,
  onChange,
  hrefs,
  className = "",
}: {
  list: ListName;
  current: ListView;
  labels: Dictionary["beta"]["views"];
  onChange?: (view: ListView) => void;
  hrefs?: Partial<Record<ListView, string>>;
  className?: string;
}) {
  return (
    <div
      className={`s-seg s-views ${className}`}
      role="group"
      aria-label={labels.label}
    >
      {LIST_VIEWS[list].map((view) => {
        const Icon = ICONS[view];
        const on = view === current;
        const body = (
          <>
            <Icon className="size-[18px] flex-none" aria-hidden />
            <span className="s-vl">{labels[view]}</span>
          </>
        );
        const href = hrefs?.[view];
        if (href) {
          return (
            <Link
              key={view}
              href={href}
              scroll={false}
              aria-current={on ? "page" : undefined}
              title={labels[view]}
              onClick={() => {
                rememberView(list, view);
                trackEvent({ name: "view_change", props: { list, view } });
              }}
            >
              {body}
            </Link>
          );
        }
        return (
          <button
            key={view}
            type="button"
            aria-pressed={on}
            title={labels[view]}
            onClick={() => {
              rememberView(list, view);
              trackEvent({ name: "view_change", props: { list, view } });
              onChange?.(view);
            }}
          >
            {body}
          </button>
        );
      })}
    </div>
  );
}
