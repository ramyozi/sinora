"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Calendar,
  CalendarDays,
  Copy,
  MapPin,
  MoreHorizontal,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import { buildResumeUrl, tripPath } from "./trip-urls";
import {
  useJournalStore,
  type SavedTrip,
  type TripStatus,
} from "@/features/travel-journal";

interface Props {
  locale: Locale;
  dict: Dictionary;
  /** Liste des villes pour traduire les slugs en noms localises. */
  cities: City[];
}

const STATUS_TONES: Record<TripStatus, string> = {
  planning: "border-accent/30 bg-accent/10 text-accent",
  ongoing: "border-emerald-300/40 bg-emerald-300/10 text-emerald-800 dark:text-emerald-400",
  completed: "border-blue-300/40 bg-blue-300/10 text-blue-700 dark:text-blue-400",
  archived: "border-border bg-surface-muted text-muted",
};

// Carte trip : nom editable, statut, dates, villes, budget. Actions : reprise,
// renommer, dupliquer, archiver, supprimer. UX simple sans modal pour rester
// fluide ; la suppression demande une confirmation pour eviter l'accident.
function TripCard({
  trip,
  locale,
  dict,
  cityNameMap,
}: {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
  cityNameMap: Map<string, string>;
}) {
  const j = dict.journal.trips;
  const statusLabels = dict.journal.tripStatuses;
  const renameTrip = useJournalStore((s) => s.renameTrip);
  const duplicateTrip = useJournalStore((s) => s.duplicateTrip);
  const archiveTrip = useJournalStore((s) => s.archiveTrip);
  const unarchiveTrip = useJournalStore((s) => s.unarchiveTrip);
  const removeTrip = useJournalStore((s) => s.removeTrip);

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(trip.name);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const cityNames = trip.cities.map((slug) => cityNameMap.get(slug) ?? slug);
  // Pour le mode boucle, on retire le doublon de queue dans le resume affiche.
  const uniqueCityNames = (() => {
    if (
      trip.cities.length > 1 &&
      trip.cities[0] === trip.cities[trip.cities.length - 1]
    ) {
      return cityNames.slice(0, -1);
    }
    return cityNames;
  })();
  const cityPreview = uniqueCityNames.slice(0, 4).join(" - ");
  const overflowCount = uniqueCityNames.length - 4;

  const dateRange = (() => {
    if (!trip.dates.start && !trip.dates.end) return null;
    if (trip.dates.start && trip.dates.end) {
      return `${trip.dates.start} > ${trip.dates.end}`;
    }
    return trip.dates.start ?? trip.dates.end;
  })();

  function commitRename() {
    const trimmed = draftName.trim();
    if (trimmed && trimmed !== trip.name) {
      renameTrip(trip.id, trimmed);
    } else {
      setDraftName(trip.name);
    }
    setEditing(false);
  }

  return (
    <article className="group rounded-card border-border bg-surface hover:border-accent/40 relative border p-4 transition-colors">
      {/* Statut */}
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${STATUS_TONES[trip.status]}`}
        >
          {statusLabels[trip.status]}
        </span>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={j.actionsMenu}
            className="text-muted hover:bg-surface-muted hover:text-foreground grid size-7 place-items-center rounded-full transition-colors"
          >
            <MoreHorizontal className="size-4" />
          </button>
          {menuOpen && (
            <div className="border-border bg-surface absolute top-full right-0 z-20 mt-1 w-44 overflow-hidden rounded-lg border shadow-lg">
              <button
                type="button"
                onClick={() => {
                  duplicateTrip(trip.id);
                  setMenuOpen(false);
                }}
                className="text-foreground hover:bg-surface-muted flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
              >
                <Copy className="size-3.5" /> {j.duplicate}
              </button>
              {trip.status === "archived" ? (
                <button
                  type="button"
                  onClick={() => {
                    unarchiveTrip(trip.id);
                    setMenuOpen(false);
                  }}
                  className="text-foreground hover:bg-surface-muted flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
                >
                  <ArchiveRestore className="size-3.5" /> {j.unarchive}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    archiveTrip(trip.id);
                    setMenuOpen(false);
                  }}
                  className="text-foreground hover:bg-surface-muted flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
                >
                  <Archive className="size-3.5" /> {j.archive}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(true);
                  setMenuOpen(false);
                }}
                className="text-accent hover:bg-accent/10 flex w-full items-center gap-2 px-3 py-2 text-left text-xs"
              >
                <Trash2 className="size-3.5" /> {j.remove}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Nom : double-clic pour editer. Le bouton crayon a cote suffit pour le tactile. */}
      <div className="mt-3 flex items-center gap-2">
        {editing ? (
          <input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setDraftName(trip.name);
                setEditing(false);
              }
            }}
            className="border-accent/40 bg-background text-foreground flex-1 rounded-md border px-2 py-1 text-base font-semibold focus:outline-none"
            maxLength={80}
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-foreground hover:text-accent flex flex-1 items-center gap-1 text-left text-base font-semibold"
          >
            <span>{trip.name}</span>
            <Pencil className="text-muted size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        )}
      </div>

      {/* Metadata : villes + dates */}
      <div className="text-muted mt-2 space-y-1 text-xs">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          <span className="truncate">
            {cityPreview}
            {overflowCount > 0 ? ` (+${overflowCount})` : ""}
          </span>
        </div>
        {dateRange && (
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            <span>{dateRange}</span>
          </div>
        )}
        {trip.plannedBudgetCNY !== null && (
          <div className="text-foreground/80">
            {j.budgetLabel}: {trip.plannedBudgetCNY.toLocaleString(locale)} CNY
          </div>
        )}
      </div>

      {/* Confirmation suppression */}
      {confirmDelete && (
        <div className="border-accent/40 bg-accent/5 mt-3 rounded-lg border p-3 text-xs">
          <p className="text-foreground">{j.removeConfirm}</p>
          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="text-muted hover:text-foreground"
            >
              {j.cancel}
            </button>
            <button
              type="button"
              onClick={() => removeTrip(trip.id)}
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-3 py-1 font-semibold"
            >
              {j.confirmRemove}
            </button>
          </div>
        </div>
      )}

      {/* CTA : programme detaille, reprise dans le planner */}
      <div className="mt-4 flex items-center justify-end gap-2">
        <Link
          href={tripPath(trip.id, locale)}
          className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
        >
          <CalendarDays className="size-3" />
          {dict.journal.trip.open}
        </Link>
        <Link
          href={buildResumeUrl(trip, locale)}
          className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
        >
          <Play className="size-3" />
          {j.resume}
        </Link>
      </div>
    </article>
  );
}

export function JournalTripsList({ locale, dict, cities }: Props) {
  const trips = useJournalStore((s) => s.trips);
  const j = dict.journal.trips;
  const cityNameMap = new Map(cities.map((c) => [c.slug, c.name[locale]]));

  if (trips.length === 0) return null;

  // Trier : voyages actifs (planning/ongoing) > completed > archived ; dans
  // chaque groupe, plus recemment modifie en premier.
  const order: TripStatus[] = ["planning", "ongoing", "completed", "archived"];
  const sorted = [...trips].sort((a, b) => {
    const sa = order.indexOf(a.status);
    const sb = order.indexOf(b.status);
    if (sa !== sb) return sa - sb;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  return (
    <section className="rounded-card border-border bg-surface border p-5 sm:p-6">
      <header>
        <h2 className="text-foreground text-lg font-semibold">{j.title}</h2>
        <p className="text-muted mt-1 text-sm">{j.subtitle}</p>
      </header>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {sorted.map((trip) => (
          <TripCard
            key={trip.id}
            trip={trip}
            locale={locale}
            dict={dict}
            cityNameMap={cityNameMap}
          />
        ))}
      </div>
    </section>
  );
}
