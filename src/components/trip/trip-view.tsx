"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { useJournalHydrated, useJournalStore } from "@/features/travel-journal";
import type { TripActivity, TripCity, TripEvent } from "./build-plan";
import { TripHeader } from "./trip-header";
import { DayPlanSection } from "./day-plan-section";
import { TripEventsPanel } from "./trip-events-panel";
import { TripClimate } from "./trip-climate";
import { TripPrint } from "./trip-print";
import type { CityRegion } from "@/data/cities";
import { TripStages } from "@/components/v2/trip/trip-stages";

interface Props {
  tripId: string;
  locale: Locale;
  dict: Dictionary;
  cities: TripCity[];
  events: TripEvent[];
  activities: TripActivity[];
  /** Bêta 2.0 : région de chaque ville, pour la frise des étapes. */
  regions?: Record<string, CityRegion>;
}

export function TripView({
  tripId,
  locale,
  dict,
  cities,
  events,
  activities,
  regions,
}: Props) {
  const hydrated = useJournalHydrated();
  const trip = useJournalStore((s) => s.trips.find((t) => t.id === tripId));
  const cityMap = useMemo(
    () => new Map(cities.map((c) => [c.slug, c])),
    [cities],
  );
  const t = dict.journal.trip;

  const back = (
    <Link
      href={localizedPath("/journal", locale)}
      className="text-muted hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
    >
      <ArrowLeft className="size-4" />
      {t.backToJournal}
    </Link>
  );

  if (!hydrated) {
    return (
      <div className="space-y-6">
        {back}
        <p className="text-muted text-sm" aria-busy>
          {dict.journal.loading}
        </p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="space-y-6">
        {back}
        <div className="rounded-card border-border bg-surface border p-6">
          <h1 className="text-foreground text-xl font-semibold">
            {t.notFoundTitle}
          </h1>
          <p className="text-muted mt-2 max-w-xl text-sm">{t.notFoundBody}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 print:hidden">
        {back}
        <TripHeader
          trip={trip}
          locale={locale}
          dict={dict}
          cityMap={cityMap}
          events={events}
        />
        {regions && (
          <TripStages
            trip={trip}
            locale={locale}
            dict={dict}
            cityMap={cityMap}
            regions={regions}
            events={events}
          />
        )}
        <TripClimate
          trip={trip}
          cityMap={cityMap}
          locale={locale}
          dict={dict}
        />
        <TripEventsPanel
          trip={trip}
          events={events}
          cityMap={cityMap}
          locale={locale}
          dict={dict}
        />
        <DayPlanSection
          trip={trip}
          locale={locale}
          dict={dict}
          cityMap={cityMap}
          events={events}
          activities={activities}
        />
      </div>
      <TripPrint
        trip={trip}
        locale={locale}
        dict={dict}
        cityMap={cityMap}
        events={events}
      />
    </>
  );
}
