"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { createMap } from "@/lib/map-style";
import { groupClose } from "@/lib/savoir-faire";
import { MapUnavailable } from "@/components/ui/map-unavailable";
import { FamilyIcon, familyClass } from "./family";
import type { SfItem, SfLabels } from "./types";

// Deux pastilles plus proches que ça à l'écran sont regroupées.
const GROUP_RADIUS = 44;

type Groups = Map<string, string[]>;

/**
 * Carte des savoir-faire : une pastille ronde par ville, à la couleur de sa
 * famille. Seule la pastille choisie affiche son nom. Les pastilles qui se
 * chevauchent se regroupent derrière un « +n » qui zoome sur le groupe.
 */
export function SfMap({
  items,
  selected,
  onSelect,
  labels,
}: {
  items: SfItem[];
  selected: string | null;
  onSelect: (slug: string | null) => void;
  labels: SfLabels;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [failed, setFailed] = useState(false);
  const [elements, setElements] = useState<Map<string, HTMLElement>>(new Map());
  const [groups, setGroups] = useState<Groups>(new Map());
  const selectRef = useRef(onSelect);
  const selectedRef = useRef(selected);

  useEffect(() => {
    selectRef.current = onSelect;
    selectedRef.current = selected;
  });

  // La carte, une seule fois.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const created = createMap(
      {
        container,
        center: [110, 32],
        zoom: 3,
        minZoom: 2.5,
        attributionControl: { compact: true },
        cooperativeGestures: false,
        locale: {
          "CooperativeGesturesHandler.WindowsHelpText": labels.gestures.desktop,
          "CooperativeGesturesHandler.MacHelpText": labels.gestures.desktop,
          "CooperativeGesturesHandler.MobileHelpText": labels.gestures.mobile,
        },
      },
      () => setFailed(true),
    );
    if (!created) return;
    const { map, stopWatch } = created;
    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();
    mapRef.current = map;
    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (!target?.closest(".sf-marker")) selectRef.current(null);
    });
    return () => {
      stopWatch();
      map.remove();
      mapRef.current = null;
    };
  }, [labels.gestures]);

  // Un marqueur par savoir-faire visible.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const els = new Map<string, HTMLElement>();
    const markers = items.map((item) => {
      const el = document.createElement("div");
      el.className = "sf-marker";
      els.set(item.slug, el);
      return new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([item.lng, item.lat])
        .addTo(map);
    });
    setElements(els);

    if (items.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      for (const item of items) bounds.extend([item.lng, item.lat]);
      const wide = window.matchMedia("(min-width: 1024px)").matches;
      map.fitBounds(bounds, {
        padding: wide
          ? { top: 80, bottom: 80, left: 80, right: 80 }
          : { top: 96, bottom: 190, left: 40, right: 110 },
        maxZoom: 7,
        duration: 0,
      });
    }

    // Regroupe les pastilles qui se chevauchent à ce niveau de zoom.
    let frame = 0;
    const regroup = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const points = items.map((item) => {
          const p = map.project([item.lng, item.lat]);
          return { id: item.slug, x: p.x, y: p.y };
        });
        const next: Groups = new Map();
        for (const g of groupClose(
          points,
          GROUP_RADIUS,
          selectedRef.current ?? undefined,
        )) {
          next.set(g.lead, g.members);
        }
        setGroups(next);
      });
    };
    regroup();
    map.on("zoomend", regroup);
    map.on("moveend", regroup);
    return () => {
      cancelAnimationFrame(frame);
      map.off("zoomend", regroup);
      map.off("moveend", regroup);
      markers.forEach((m) => m.remove());
    };
  }, [items]);

  // Le point choisi passe devant, et la carte le ramène à l'écran au besoin.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.fire("moveend");
    const item = items.find((i) => i.slug === selected);
    if (!item) return;
    const p = map.project([item.lng, item.lat]);
    const { clientWidth: w, clientHeight: h } = map.getContainer();
    const wide = w >= 700;
    const inView =
      p.x > 40 && p.x < w - 170 && p.y > 90 && p.y < h - (wide ? 60 : 200);
    if (!inView) {
      map.easeTo({
        center: [item.lng, item.lat],
        offset: wide ? [0, 0] : [0, -60],
        duration: 500,
      });
    }
  }, [selected, items]);

  const zoomTo = (members: string[]) => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new maplibregl.LngLatBounds();
    for (const slug of members) {
      const item = items.find((i) => i.slug === slug);
      if (item) bounds.extend([item.lng, item.lat]);
    }
    map.fitBounds(bounds, {
      padding: 120,
      maxZoom: map.getZoom() + 2.5,
      duration: 600,
    });
  };

  const hidden = new Set<string>();
  for (const [lead, members] of groups) {
    for (const m of members) if (m !== lead) hidden.add(m);
  }

  return (
    <div className="sf-mapbox">
      <div
        ref={containerRef}
        className="isolate h-full w-full"
        role="region"
        aria-label={labels.mapLabel}
      />
      {items.map((item) => {
        const el = elements.get(item.slug);
        if (!el) return null;
        const on = item.slug === selected;
        const members = groups.get(item.slug);
        const extra = members ? members.length - 1 : 0;
        el.style.zIndex = on ? "3" : extra ? "2" : "1";
        el.style.display = hidden.has(item.slug) ? "none" : "";
        return createPortal(
          <span className={`sf-pinwrap ${familyClass(item.family)}`}>
            <button
              type="button"
              className={on ? "sf-pin sf-on" : "sf-pin"}
              aria-pressed={on}
              aria-label={`${item.name}, ${item.city}`}
              onClick={() => onSelect(on ? null : item.slug)}
            >
              <span className="sf-dot">
                <FamilyIcon family={item.family} className="size-4" />
              </span>
              {on ? <span className="sf-pinlabel">{item.short}</span> : null}
            </button>
            {extra > 0 && members ? (
              <button
                type="button"
                className="sf-more"
                aria-label={`+${extra}, ${labels.cluster.replace("{n}", String(extra + 1))}`}
                onClick={() => zoomTo(members)}
              >
                +{extra}
              </button>
            ) : null}
          </span>,
          el,
          item.slug,
        );
      })}
      {failed ? <MapUnavailable message={labels.unavailable} /> : null}
    </div>
  );
}
