"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, Navigation } from "lucide-react";
import { mapProviders, type MapPlace } from "@/lib/maps";

interface Props {
  /** Lieu a ouvrir : nom, ville, adresse, coordonnees WGS-84. */
  place: MapPlace;
  /** Libelle du bouton declencheur. */
  buttonLabel: string;
  /** Titre du panneau ("Ouvrir dans"). */
  title: string;
  /** Etiquette des fournisseurs utilisables en Chine. */
  chinaHint: string;
  /** Variante visuelle du bouton. */
  variant?: "primary" | "outline";
}

// Menu de navigation multi-cartes.
//
// Sur clic, ouvre une bottom sheet sur mobile (panneau ancre en bas, plein
// largeur, avec fond grise) et un dropdown sur desktop (ancre sous le
// bouton). Chaque entree est un lien `https` universel qui ouvre
// l'application native sur mobile si elle est installee, la version web
// sinon. Les fournisseurs adaptes a la Chine sont signales.
// Le panneau est rendu a la racine du document : une carte parente qui
// masque ce qui deborde (overflow) ne peut plus le couper ni le recouvrir.
/** Hauteur approximative du menu déroulant, pour choisir de l'ouvrir en haut. */
const PANEL_HEIGHT = 300;

export function MapNavigationMenu({
  place,
  buttonLabel,
  title,
  chinaHint,
  variant = "outline",
}: Props) {
  const [open, setOpen] = useState(false);
  // Position du menu deroulant sur grand ecran, sous le bouton.
  const [anchor, setAnchor] = useState<{
    top?: number;
    bottom?: number;
    right: number;
  } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  function placeMenu() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const right = Math.max(8, window.innerWidth - rect.right);
    // Pas la place sous le bouton : le menu s'ouvre au-dessus.
    const up =
      rect.bottom + PANEL_HEIGHT > window.innerHeight &&
      rect.top > PANEL_HEIGHT;
    setAnchor(
      up
        ? { bottom: window.innerHeight - rect.top + 8, right }
        : { top: rect.bottom + 8, right },
    );
  }

  // Fermeture au clic exterieur et a la touche Echap ; le menu suit le
  // bouton au defilement et au redimensionnement.
  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      const target = e.target as Node;
      if (ref.current?.contains(target) || panelRef.current?.contains(target))
        return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", placeMenu, { passive: true });
    window.addEventListener("resize", placeMenu);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", placeMenu);
      window.removeEventListener("resize", placeMenu);
    };
  }, [open]);

  const buttonClass =
    variant === "primary"
      ? "flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
      : "flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent/40";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!open) placeMenu();
          setOpen((o) => !o);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className={buttonClass}
      >
        <Navigation className="size-4" />
        {buttonLabel}
      </button>

      {open &&
        createPortal(
          <>
            {/* Fond grise : mobile uniquement (bottom sheet). */}
            <button
              type="button"
              aria-hidden
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[60] cursor-default bg-black/40 sm:hidden"
            />
            {/* Panneau : bottom sheet sur mobile, dropdown sur desktop. */}
            <div
              ref={panelRef}
              role="menu"
              style={
                anchor
                  ? ({
                      "--menu-top":
                        anchor.top != null ? `${anchor.top}px` : "auto",
                      "--menu-bottom":
                        anchor.bottom != null ? `${anchor.bottom}px` : "auto",
                      "--menu-right": `${anchor.right}px`,
                    } as React.CSSProperties)
                  : undefined
              }
              className="border-border bg-surface fixed inset-x-0 bottom-0 z-[61] rounded-t-2xl border-t p-4 pb-7 shadow-2xl sm:inset-x-auto sm:top-[var(--menu-top)] sm:right-[var(--menu-right)] sm:bottom-[var(--menu-bottom)] sm:w-72 sm:rounded-xl sm:border sm:p-2 sm:pb-2 sm:shadow-xl"
            >
              <div className="text-muted px-1 pb-2 text-xs font-semibold tracking-wide uppercase">
                {title}
              </div>
              <ul className="space-y-1">
                {mapProviders.map((provider) => (
                  <li key={provider.id}>
                    <a
                      href={provider.build(place)}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setOpen(false)}
                      className="text-foreground hover:bg-surface-muted flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="text-accent size-4" />
                        {provider.label}
                      </span>
                      {provider.chinaReady && (
                        <span className="bg-accent/10 text-accent rounded-full px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                          {chinaHint}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
