"use client";

import { Thermometer } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useCityContext } from "@/features/city-context/store";
import { WeatherCard } from "@/components/destinations/weather-card";
import { AirQualityCard } from "@/components/destinations/air-quality-card";

// Météo et qualité de l'air chargées dans le navigateur depuis
// /api/city-context (gardé 30 minutes par le CDN). La page de la ville n'a
// plus à être recalculée toutes les 30 minutes pour rester à jour.

export type ConditionsDict = Pick<Dictionary, "weather" | "airQuality">;

function useConditions(slug: string) {
  const entry = useCityContext([slug])[slug];
  if (entry === undefined || entry === "loading") return "loading" as const;
  if (entry === "error") return null;
  return entry;
}

/** Température actuelle dans l'en-tête, affichée une fois connue. */
export function LiveTemperature({
  slug,
  label,
}: {
  slug: string;
  label: string;
}) {
  const conditions = useConditions(slug);
  if (!conditions || conditions === "loading" || !conditions.weather) {
    return null;
  }
  return (
    <div>
      <Thermometer
        className="size-[18px] flex-none text-[var(--s-mut)]"
        aria-hidden
      />
      <div>
        <div className="s-xs s-mut">{label}</div>
        <div className="s-sm s-b">
          {Math.round(conditions.weather.current.temperature)}°
        </div>
      </div>
    </div>
  );
}

/** Cartes météo et qualité de l'air de la partie pratique. */
export function LiveConditionCards({
  slug,
  locale,
  dict,
}: {
  slug: string;
  locale: Locale;
  dict: ConditionsDict;
}) {
  const conditions = useConditions(slug);
  if (conditions === "loading") {
    return (
      <div aria-busy="true" className="grid gap-6">
        <div className="rounded-card border-border bg-surface h-56 animate-pulse border" />
        <div className="rounded-card border-border bg-surface h-32 animate-pulse border" />
      </div>
    );
  }
  // Les cartes ne lisent que ces deux parties du dictionnaire.
  const full = dict as Dictionary;
  return (
    <>
      <WeatherCard
        weather={conditions?.weather ?? null}
        locale={locale}
        dict={full}
      />
      <AirQualityCard aqi={conditions?.aqi ?? null} dict={full} />
    </>
  );
}
