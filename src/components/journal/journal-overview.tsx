"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookHeart,
  CalendarPlus,
  Heart,
  MapPinned,
  NotebookPen,
  Sparkles,
  X,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { City } from "@/data/cities";
import { localizedPath } from "@/lib/navigation";
import { useJournalHydrated, useJournalStore } from "@/features/travel-journal";
import { JournalBackup } from "./journal-backup";
import { QuickNoteForm } from "./quick-note-form";
import { JournalNotesList } from "./journal-notes-list";
import { JournalTripsList } from "./journal-trips-list";
import { NextTripCard } from "./next-trip-card";
import { NewTripForm } from "@/components/trip/new-trip-form";
import type { TripCity, TripEvent } from "@/components/trip/build-plan";

// Vue principale du carnet : header chaleureux, stats, et bloc notes rapide
// pour valider la persistence end-to-end. Le reste arrivera dans les PRs
// successives (saved trips, budget, planner, memories, favorites, insights).
export function JournalOverview({
  locale,
  dict,
  cities,
  catalog,
  v2 = false,
}: {
  locale: Locale;
  dict: Dictionary;
  cities: City[];
  catalog: { cities: TripCity[]; events: TripEvent[] };
  /** En-tête de la bêta 2.0 : bandeau marine. */
  v2?: boolean;
}) {
  const hydrated = useJournalHydrated();
  const [creating, setCreating] = useState(false);
  const trips = useJournalStore((s) => s.trips);
  const notes = useJournalStore((s) => s.notes);
  const favorites = useJournalStore((s) => s.favorites);
  const memories = useJournalStore((s) => s.memories);

  const j = dict.journal;
  const stats = [
    { label: j.stats.trips, value: trips.length, icon: MapPinned },
    { label: j.stats.notes, value: notes.length, icon: NotebookPen },
    { label: j.stats.favorites, value: favorites.length, icon: Heart },
    { label: j.stats.memories, value: memories.length, icon: Sparkles },
  ];
  const isEmpty = trips.length === 0 && notes.length === 0;

  return (
    <div className="space-y-8">
      {v2 ? (
        <header className="s-card s-gnavy border-0 p-5 lg:p-8">
          <h1 className="s-h1">{j.title}</h1>
          <p className="s-sm mt-1.5 max-w-2xl text-[#b9c6da]">{j.subtitle}</p>
          <button
            type="button"
            onClick={() => setCreating((c) => !c)}
            aria-expanded={creating}
            className="s-btn mt-4"
          >
            <CalendarPlus className="size-[18px]" aria-hidden />
            {j.newTrip.open}
          </button>
        </header>
      ) : (
        <header className="rounded-card border-border bg-surface relative overflow-hidden border p-6 sm:p-8">
          <div
            aria-hidden
            className="bg-accent/10 pointer-events-none absolute -top-12 -right-12 h-52 w-52 rounded-full blur-3xl"
          />
          <div className="relative">
            <div className="border-accent/30 bg-accent/10 text-accent inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase">
              <BookHeart className="size-3.5" />
              {j.localFirstBadge}
            </div>
            <h1 className="text-foreground mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {j.title}
            </h1>
            <p className="text-muted mt-2 max-w-2xl text-sm sm:text-base">
              {j.subtitle}
            </p>
            <button
              type="button"
              onClick={() => setCreating((c) => !c)}
              aria-expanded={creating}
              className="bg-accent text-accent-foreground hover:bg-accent/90 mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
            >
              <CalendarPlus className="size-4" />
              {j.newTrip.open}
            </button>
          </div>
        </header>
      )}

      {creating && (
        <section className="rounded-card border-accent/30 bg-surface border p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-foreground text-lg font-semibold">
                {j.newTrip.title}
              </h2>
              <p className="text-muted mt-1 text-sm">{j.newTrip.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setCreating(false)}
              aria-label={j.newTrip.close}
              className="text-muted hover:bg-surface-muted hover:text-foreground grid size-8 place-items-center rounded-full"
            >
              <X className="size-4" />
            </button>
          </div>
          <NewTripForm
            cities={catalog.cities}
            events={catalog.events}
            locale={locale}
            dict={dict}
          />
        </section>
      )}

      {hydrated && (
        <NextTripCard
          locale={locale}
          dict={dict}
          cityNames={new Map(cities.map((c) => [c.slug, c.name[locale]]))}
        />
      )}

      {/* Carte stats : visibilite immediate sur le contenu du carnet. Les
          compteurs n'apparaissent qu'apres hydration pour eviter un flash
          de zeros sur un appareil ou l'utilisateur a deja des donnees. */}
      <section
        aria-busy={!hydrated}
        hidden={hydrated && isEmpty}
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-card border-border bg-surface flex items-center gap-3 border p-3 sm:p-4"
          >
            <span className="bg-accent/10 text-accent grid size-9 shrink-0 place-items-center rounded-xl sm:size-10">
              <Icon className="size-5" />
            </span>
            <div>
              <div className="text-muted truncate text-xs tracking-wide uppercase">
                {label}
              </div>
              <div className="text-foreground text-xl font-semibold">
                {hydrated ? value : "-"}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Empty state : on le montre uniquement apres hydration ET si le
          carnet est vide. Pendant la rehydration on garde la coquille mais
          on n'affiche pas l'invite, pour eviter un flash chez les utilisateurs
          qui ont deja des donnees. */}
      {hydrated && isEmpty && (
        <section className="rounded-card border-border bg-surface border border-dashed p-6 text-center sm:p-10">
          <div className="mx-auto max-w-xl">
            <div className="bg-accent/10 text-accent mx-auto grid size-12 place-items-center rounded-2xl">
              <BookHeart className="size-6" />
            </div>
            <h2 className="text-foreground mt-4 text-lg font-semibold sm:text-xl">
              {j.empty.title}
            </h2>
            <p className="text-muted mt-2 text-sm">{j.empty.description}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link
                href={`${localizedPath("/route-planner", locale)}?mode=base`}
                className="bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors"
              >
                <MapPinned className="size-4" />
                {j.empty.ctaPlanner}
              </Link>
              <a
                href="#quick-note"
                className="border-border bg-surface text-foreground hover:border-accent/40 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
              >
                <NotebookPen className="size-4" />
                {j.empty.ctaNote}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Liste des voyages sauvegardes : ne s'affiche que si on a au moins
          un trip dans le carnet, sinon l'empty state au-dessus prend la place. */}
      {hydrated && trips.length > 0 && (
        <JournalTripsList locale={locale} dict={dict} cities={cities} />
      )}

      {/* Section notes : capture rapide d'idees / phrases / adresses. */}
      <section
        id="quick-note"
        className="rounded-card border-border bg-surface border p-5 sm:p-6"
      >
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-foreground text-lg font-semibold">
              {j.notes.title}
            </h2>
            <p className="text-muted mt-1 text-sm">{j.notes.subtitle}</p>
          </div>
        </header>
        <div className="mt-4">
          <QuickNoteForm dict={dict} />
        </div>
        <div className="mt-6">
          <JournalNotesList dict={dict} hydrated={hydrated} />
        </div>
      </section>

      {/* Sauvegarde : seul moyen de garder un carnet local. */}
      <JournalBackup dict={dict} />
    </div>
  );
}
