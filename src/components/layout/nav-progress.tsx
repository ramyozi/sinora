"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { isInternalNavigation, onNavProgress } from "@/lib/nav-progress";

/** Au-delà, on considère la navigation abandonnée et on retire la barre. */
const GIVE_UP_MS = 8_000;

// Barre fine en haut de l'écran pendant qu'une page charge, et lien cliqué
// marqué « en attente ». Montée dans le layout, pour les deux interfaces.
export function NavProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const location = `${pathname}?${searchParams.toString()}`;

  // Nouvelle adresse affichée : la navigation est terminée.
  const [shown, setShown] = useState(location);
  if (shown !== location) {
    setShown(location);
    setPending(false);
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("data-no-progress")) return;
      // next/link annule le clic natif pour naviguer lui-même : on regarde
      // donc le clic avant lui, sans tenir compte de defaultPrevented.
      if (
        !isInternalNavigation(
          anchor,
          {
            button: e.button,
            metaKey: e.metaKey,
            ctrlKey: e.ctrlKey,
            shiftKey: e.shiftKey,
            altKey: e.altKey,
            defaultPrevented: false,
          },
          window.location,
        )
      )
        return;
      anchor.setAttribute("data-pending", "");
      setPending(true);
    };
    document.addEventListener("click", onClick, { capture: true });
    const off = onNavProgress(setPending);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      off();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!pending) {
      root.removeAttribute("data-navigating");
      for (const el of document.querySelectorAll("[data-pending]"))
        el.removeAttribute("data-pending");
      return;
    }
    root.setAttribute("data-navigating", "");
    const timer = setTimeout(() => setPending(false), GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  return (
    <div
      aria-hidden
      className="nav-progress print:hidden"
      data-active={pending ? "" : undefined}
    />
  );
}
