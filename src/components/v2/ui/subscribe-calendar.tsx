"use client";

import { useState } from "react";
import { CalendarPlus, Check, Copy } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

// Abonnement à l'agenda d'une ville (ou de toute la Chine) : lien webcal://
// pour Apple Calendrier et Outlook, lien Google Agenda, et lien brut.
export function SubscribeCalendar({
  city,
  cityName,
  locale,
  dict,
}: {
  /** Slug de la ville, ou "all" pour toute la Chine. */
  city: string;
  cityName?: string;
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.beta.subscribe;
  const [origin, setOrigin] = useState("https://sinora.ramzibenmansour.com");
  const [copied, setCopied] = useState(false);
  // Le panneau s'ouvre du côté où il a la place.
  const [alignRight, setAlignRight] = useState(false);
  const [open, setOpen] = useState(false);

  const https = `${origin}/api/calendar/${city}?lang=${locale}`;
  const webcal = https.replace(/^https?:/, "webcal:");
  const google = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(https);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t.copy, https);
    }
  }

  return (
    <details
      className="relative"
      // Adresse du site en cours (preview ou production), lue à l'ouverture.
      onToggle={(e) => {
        setOpen(e.currentTarget.open);
        setOrigin(window.location.origin);
        const box = e.currentTarget.getBoundingClientRect();
        setAlignRight(box.left + 288 > window.innerWidth - 16);
      }}
    >
      <summary className="s-btn2 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <CalendarPlus className="size-[18px]" aria-hidden />
        {t.button}
      </summary>
      {open ? (
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a, button"))
              trackEvent({
                name: "calendar_subscribe",
                props: { target: city },
              });
          }}
          className={`s-card absolute z-20 mt-2 w-72 max-w-[calc(100vw-2rem)] p-3 shadow-lg ${alignRight ? "right-0" : "left-0"}`}
        >
          <p className="text-sm font-semibold">
            {cityName ? fmt(t.title, { city: cityName }) : t.titleAll}
          </p>
          <ul className="mt-2 grid gap-1.5">
            <li>
              <a href={webcal} className="s-chip w-full justify-start">
                {t.apple}
              </a>
            </li>
            <li>
              <a
                href={google}
                target="_blank"
                rel="noopener noreferrer"
                className="s-chip w-full justify-start"
              >
                {t.google}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={copy}
                className="s-chip w-full justify-start"
              >
                {copied ? (
                  <Check className="size-4" aria-hidden />
                ) : (
                  <Copy className="size-4" aria-hidden />
                )}
                {copied ? t.copied : t.copy}
              </button>
            </li>
          </ul>
          <p className="s-sm s-mut mt-2">{t.hint}</p>
        </div>
      ) : null}
    </details>
  );
}
