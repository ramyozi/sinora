"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { createMap } from "@/lib/map-style";
import { MapUnavailable } from "@/components/ui/map-unavailable";

export interface ActivityPoint {
  slug: string;
  title: string;
  kind: string;
  city: string;
  lat: number;
  lng: number;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? "&#39;",
  );
}

// Carte des lieux d'une recherche : un point par lieu, aperçu au survol,
// clic vers la fiche. La vue s'ajuste à l'ensemble des points.
export function ActivitiesMap({
  points,
  locale,
  dict,
}: {
  points: ActivityPoint[];
  locale: Locale;
  dict: Dictionary;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || points.length === 0) return;
    const created = createMap(
      {
        container,
        center: [points[0].lng, points[0].lat],
        zoom: 10,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText":
            dict.routePlanner.gestures.desktop,
          "CooperativeGesturesHandler.MacHelpText":
            dict.routePlanner.gestures.desktop,
          "CooperativeGesturesHandler.MobileHelpText":
            dict.routePlanner.gestures.mobile,
        },
      },
      () => setFailed(true),
    );
    if (!created) return;
    const { map, stopWatch } = created;
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );

    const bounds = new maplibregl.LngLatBounds();
    const markers = points.map((p) => {
      const el = document.createElement("a");
      el.href = localizedPath(`/activites/${p.slug}`, locale);
      el.className = "exploration-marker";
      el.setAttribute("aria-label", p.title);
      el.innerHTML = `
        <span class="dot" aria-hidden="true"></span>
        <div class="card" role="tooltip">
          <div class="region">${escapeHtml(p.kind)}</div>
          <div class="tagline"><strong>${escapeHtml(p.title)}</strong><br>${escapeHtml(p.city)}</div>
        </div>`;
      bounds.extend([p.lng, p.lat]);
      return new maplibregl.Marker({
        element: el,
        anchor: "top",
        offset: [0, -6],
      })
        .setLngLat([p.lng, p.lat])
        .addTo(map);
    });
    map.fitBounds(bounds, { padding: 60, maxZoom: 14, duration: 0 });

    return () => {
      stopWatch();
      markers.forEach((m) => m.remove());
      map.remove();
    };
  }, [points, locale, dict]);

  return (
    <div className="relative h-[70vh] w-full overflow-hidden rounded-lg border border-[var(--s-bd)]">
      <div
        ref={containerRef}
        className="isolate h-full w-full"
        role="application"
        aria-label={dict.beta.views.map}
      />
      {failed ? <MapUnavailable message={dict.maps.unavailable} /> : null}
    </div>
  );
}
