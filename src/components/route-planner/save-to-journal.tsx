"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { BookHeart, Check, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { RouteStyle } from "@/data/routes/style";
import type { CityTag } from "@/data/cities";
import type { DietRestriction, TravelProfile } from "@/data/routes/preferences";
import type { TripDates } from "@/data/routes/duration";
import { localizedPath } from "@/lib/navigation";
import { tripPath } from "@/components/journal/trip-urls";
import {
  useJournalStore,
  useJournalHydrated,
  type SavedTrip,
} from "@/features/travel-journal";
import { trackEvent } from "@/lib/analytics";

interface Props {
  locale: Locale;
  dict: Dictionary;
  /** Snapshot du planner courant : ce qui sera sauvegarde. */
  snapshot: {
    cities: string[];
    originSlug: string | null;
    destinationSlug: string | null;
    style: RouteStyle;
    profile: TravelProfile;
    diet: DietRestriction[];
    interests: CityTag[];
    dates: TripDates;
    pinnedEventSlugs: string[];
  };
  /** ID du trip a mettre a jour. null = nouveau trip. */
  existingTripId: string | null;
  /** Nom affiché d'une ville, pour proposer un nom de voyage lisible. */
  cityName: (slug: string) => string;
}

// Sous-composant : panneau monte uniquement quand le bouton est ouvert. Les
// valeurs initiales sont calculees lors du mount, pas via useEffect, pour
// rester compatible avec la regle react-hooks/set-state-in-effect.
interface PanelProps {
  locale: Locale;
  dict: Dictionary;
  existing: SavedTrip | null;
  snapshot: Props["snapshot"];
  onClose: () => void;
  cityName: (slug: string) => string;
}

function SavePanel({
  locale,
  dict,
  existing,
  snapshot,
  onClose,
  cityName,
}: PanelProps) {
  const saveTrip = useJournalStore((s) => s.saveTrip);
  const updateTrip = useJournalStore((s) => s.updateTrip);
  const setActiveTrip = useJournalStore((s) => s.setActiveTrip);
  const t = dict.routePlanner.saveToJournal;

  const defaultName = existing
    ? existing.name
    : snapshot.cities.length >= 2
      ? `${cityName(snapshot.cities[0])} - ${cityName(snapshot.cities[snapshot.cities.length - 1])}`
      : t.defaultName;
  const defaultBudget = existing?.plannedBudgetCNY?.toString() ?? "";

  const [name, setName] = useState(defaultName);
  const [budget, setBudget] = useState(defaultBudget);
  const [savedTrip, setSavedTrip] = useState<SavedTrip | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const plannedBudget = budget.trim() ? Number(budget) : null;
    const plannedBudgetCNY =
      plannedBudget && Number.isFinite(plannedBudget) && plannedBudget > 0
        ? plannedBudget
        : null;

    if (existing) {
      // Reprise depuis le carnet : on met a jour tout l'itineraire, pas
      // seulement le nom. Les evenements epingles sont fusionnes.
      const patch = {
        name: trimmed,
        cities: snapshot.cities,
        originSlug: snapshot.originSlug,
        destinationSlug: snapshot.destinationSlug,
        style: snapshot.style,
        profile: snapshot.profile,
        diet: snapshot.diet,
        interests: snapshot.interests,
        dates: snapshot.dates,
        plannedBudgetCNY,
        pinnedEventSlugs: Array.from(
          new Set([...existing.pinnedEventSlugs, ...snapshot.pinnedEventSlugs]),
        ),
      };
      updateTrip(existing.id, patch);
      setActiveTrip(existing.id);
      setSavedTrip({ ...existing, ...patch });
    } else {
      trackEvent({ name: "trip_created", props: { mode: "route" } });
      const trip = saveTrip({
        name: trimmed,
        cities: snapshot.cities,
        originSlug: snapshot.originSlug,
        destinationSlug: snapshot.destinationSlug,
        style: snapshot.style,
        profile: snapshot.profile,
        diet: snapshot.diet,
        interests: snapshot.interests,
        dates: snapshot.dates,
        plannedBudgetCNY,
        pinnedEventSlugs: snapshot.pinnedEventSlugs,
        notes: "",
      });
      setActiveTrip(trip.id);
      setSavedTrip(trip);
    }
  }

  if (savedTrip) {
    return (
      <div className="space-y-3 text-sm">
        <div className="text-accent flex items-center gap-2">
          <Check className="size-4" />
          <span className="font-semibold">{t.saved}</span>
        </div>
        <p className="text-muted">{t.savedHint}</p>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-foreground text-xs"
          >
            {t.continue}
          </button>
          <div className="flex items-center gap-3">
            <Link
              href={localizedPath("/journal", locale)}
              className="text-muted hover:text-foreground text-xs"
            >
              {t.openJournal}
            </Link>
            <Link
              href={tripPath(savedTrip.id, locale)}
              className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              {t.openTrip}
              <ChevronRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div>
        <h3 className="text-foreground text-sm font-semibold">
          {existing ? t.updateTitle : t.title}
        </h3>
        <p className="text-muted mt-0.5 text-xs">
          {snapshot.cities.length} {t.citiesShort}
        </p>
      </div>
      <label className="block">
        <span className="text-muted block text-xs font-medium">
          {t.nameLabel}
        </span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.namePlaceholder}
          maxLength={80}
          className="border-border bg-background text-foreground placeholder:text-muted focus:border-accent mt-1 h-10 w-full rounded-lg border px-3 text-sm focus:outline-none"
          autoFocus
        />
      </label>
      <label className="block">
        <span className="text-muted block text-xs font-medium">
          {t.budgetLabel}
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder={t.budgetPlaceholder}
          className="border-border bg-background text-foreground placeholder:text-muted focus:border-accent mt-1 h-10 w-full rounded-lg border px-3 text-sm focus:outline-none"
        />
      </label>
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="text-muted hover:text-foreground text-xs"
        >
          {t.cancel}
        </button>
        <button
          type="submit"
          disabled={!name.trim()}
          className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BookHeart className="size-3" />
          {existing ? t.updateSubmit : t.submit}
        </button>
      </div>
    </form>
  );
}

// CTA "Sauvegarder dans mon carnet" : ouvre un panneau contextuel qui appelle
// le store Zustand pour persister le trip. Le panneau est demontre/remonte
// a chaque ouverture pour reinitialiser ses valeurs proprement (et eviter
// les set-state-in-effect liees a la pre-fill).
export function SaveToJournal({
  locale,
  dict,
  snapshot,
  existingTripId,
  cityName,
}: Props) {
  const hydrated = useJournalHydrated();
  const trips = useJournalStore((s) => s.trips);
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const existing = existingTripId
    ? (trips.find((t) => t.id === existingTripId) ?? null)
    : null;
  const t = dict.routePlanner.saveToJournal;

  // Fermer le panneau au clic exterieur. handler attache uniquement quand
  // `open` est vrai pour ne pas faire fuiter de listeners.
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const canSave = hydrated && snapshot.cities.length > 0;
  // Rien a enregistrer tant qu'aucune ville n'est choisie : le bouton
  // n'apparait qu'a ce moment plutot que de rester grise sans explication.
  if (!canSave) return null;

  return (
    <div ref={formRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="border-accent/40 bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      >
        <BookHeart className="size-3.5" />
        {existing ? t.updateLabel : t.label}
      </button>

      {open && (
        <div className="rounded-card border-border bg-surface absolute top-full right-0 z-30 mt-2 w-80 border p-4 shadow-xl">
          <SavePanel
            locale={locale}
            dict={dict}
            existing={existing}
            snapshot={snapshot}
            onClose={() => setOpen(false)}
            cityName={cityName}
          />
        </div>
      )}
    </div>
  );
}
