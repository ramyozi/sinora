"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { CityMap as CityMapType } from "./city-map";

// La bibliothèque de cartes pèse environ 1 Mo : elle n'est chargée que
// lorsque la carte approche de l'écran. Le cadre réservé a la hauteur de la
// carte, la page ne bouge donc pas à son arrivée.
const CityMap = dynamic(() => import("./city-map").then((m) => m.CityMap), {
  ssr: false,
  loading: () => <MapFrame />,
});

function MapFrame() {
  return (
    <div className="rounded-card border-border bg-surface-muted h-80 w-full border sm:h-96" />
  );
}

export function LazyCityMap(props: ComponentProps<typeof CityMapType>) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-testid="city-map">
      {near ? <CityMap {...props} /> : <MapFrame />}
    </div>
  );
}
