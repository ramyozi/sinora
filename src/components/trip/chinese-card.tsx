"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Languages, MapPin, X } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { buildMapUrl } from "@/lib/maps/providers";
import { trackEvent } from "@/lib/analytics";

/** Lieu du catalogue, avec ses noms en caractères chinois. */
export interface ChinesePlace {
  /** `event:<slug>` ou `activity:<slug>`. */
  key: string;
  name: string;
  /** District ou lieu précis. */
  detail: string | null;
  city: string | null;
  lat: number;
  lng: number;
}

const PlacesContext = createContext<Map<string, ChinesePlace>>(new Map());

export function ChinesePlacesProvider({
  places,
  children,
}: {
  places: ChinesePlace[];
  children: React.ReactNode;
}) {
  const [map] = useState(() => new Map(places.map((p) => [p.key, p])));
  return <PlacesContext value={map}>{children}</PlacesContext>;
}

export function useChinesePlace(
  ref: { kind: "event" | "activity"; slug: string } | null,
): ChinesePlace | null {
  const map = useContext(PlacesContext);
  return ref ? (map.get(`${ref.kind}:${ref.slug}`) ?? null) : null;
}

// Phrase à montrer, en chinois quelle que soit la langue de la page.
const TAKE_ME = "请带我去这里";

/**
 * Bouton et fiche plein écran : nom du lieu en grands caractères chinois,
 * district et ville, à montrer à un chauffeur ou à un passant.
 */
export function ChineseCardButton({
  place,
  dict,
  className,
  label,
}: {
  place: ChinesePlace;
  dict: Dictionary;
  className?: string;
  /** Texte visible à côté de l'icône ; sans lui, le bouton est une icône seule. */
  label?: string;
}) {
  const t = dict.journal.trip.chineseCard;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const where = [place.detail, place.city].filter(Boolean).join(" · ");

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setOpen(true);
          trackEvent({
            name: "show_chinese",
            props: { kind: place.key.split(":")[0] },
          });
        }}
        aria-label={label ? undefined : t.open}
        title={label ? undefined : t.open}
      >
        <Languages className={label ? "size-[18px]" : "size-3.5"} aria-hidden />
        {label}
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        aria-label={t.title}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-black backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-neutral-600">{t.title}</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-10 place-items-center rounded-full bg-neutral-100 text-neutral-800"
              aria-label={t.close}
            >
              <X className="size-5" />
            </button>
          </div>
          <div
            lang="zh-CN"
            className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
          >
            <p className="text-2xl text-neutral-700 sm:text-3xl">{TAKE_ME}</p>
            <p className="text-5xl leading-tight font-bold break-words sm:text-7xl">
              {place.name}
            </p>
            {where && (
              <p className="text-2xl text-neutral-800 sm:text-4xl">{where}</p>
            )}
            <p lang="" className="text-sm text-neutral-500">
              {t.takeMeHint}
            </p>
          </div>
          <a
            href={buildMapUrl("amap", {
              name: place.name,
              city: place.city ?? "",
              lat: place.lat,
              lng: place.lng,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto inline-flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-6 text-sm font-semibold text-white"
          >
            <MapPin className="size-4" />
            {t.openMap}
          </a>
        </div>
      </dialog>
    </>
  );
}
