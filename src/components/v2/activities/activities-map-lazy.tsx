"use client";

import dynamic from "next/dynamic";

// MapLibre ne se charge que dans le navigateur, et seulement pour la vue carte.
export const ActivitiesMapLazy = dynamic(
  () => import("./activities-map").then((m) => m.ActivitiesMap),
  {
    ssr: false,
    loading: () => <div className="s-map h-[70vh] rounded-lg" />,
  },
);
