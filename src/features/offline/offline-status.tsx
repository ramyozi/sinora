"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * Enregistre le service worker (en production) et signale l'absence de
 * réseau par un bandeau.
 */
export function OfflineStatus({ dict }: { dict: Dictionary }) {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Sans service worker, le site reste utilisable en ligne.
    });
  }, []);

  if (online) return null;
  return (
    <div
      role="status"
      className="bg-foreground text-background flex items-center justify-center gap-2 px-4 py-2 text-center text-sm print:hidden"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden />
      {dict.offline.banner}
    </div>
  );
}
