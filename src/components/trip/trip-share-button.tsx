"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SavedTrip } from "@/features/travel-journal";
import {
  SHARE_MAX_LENGTH,
  encodeSharedTrip,
  shareableTrip,
} from "@/features/travel-journal/lib/share";
import { localizedPath } from "@/lib/navigation";
import { useTripPlan } from "./use-trip-plan";
import { trackEvent } from "@/lib/analytics";

// Lien de partage d'un voyage : étapes, dates et programme dans le fragment
// de l'adresse, rien n'est envoyé au serveur. Partage natif quand il existe,
// sinon copie dans le presse-papiers.
export function TripShareButton({
  trip,
  locale,
  dict,
}: {
  trip: SavedTrip;
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.journal.share;
  const { days, allItems } = useTripPlan(trip);
  const [status, setStatus] = useState<"idle" | "copied" | "too-long">("idle");

  async function share() {
    const code = await encodeSharedTrip(shareableTrip(trip, days, allItems));
    if (code.length > SHARE_MAX_LENGTH) {
      setStatus("too-long");
      return;
    }
    trackEvent({ name: "trip_shared" });
    const url = `${window.location.origin}${localizedPath("/journal/partage", locale)}#${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: trip.name, url });
      } catch {
        // Partage annulé : rien à faire.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2500);
    } catch {
      // Presse-papiers refusé : on affiche le lien pour le copier à la main.
      window.prompt(t.copyManually, url);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={share}
        className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors"
      >
        {status === "copied" ? (
          <Check className="text-accent size-4" aria-hidden />
        ) : (
          <Share2 className="size-4" aria-hidden />
        )}
        {status === "copied" ? t.copied : t.button}
      </button>
      {status === "too-long" ? (
        <span role="alert" className="text-accent max-w-xs text-xs">
          {t.tooLong}
        </span>
      ) : null}
      {status === "copied" ? (
        <span role="status" className="sr-only">
          {t.copied}
        </span>
      ) : null}
    </span>
  );
}
