"use client";

import { useRouter } from "next/navigation";
import { SEASON_COOKIE } from "@/lib/season-theme";

// Active ou coupe l'habillage des fêtes, mémorisé un an.
export function SeasonToggle({
  disabled,
  labels,
}: {
  disabled: boolean;
  labels: { title: string; on: string; off: string };
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!disabled}
      aria-label={labels.title}
      className="s-chip"
      onClick={() => {
        document.cookie = disabled
          ? `${SEASON_COOKIE}=; path=/; max-age=0; samesite=lax`
          : `${SEASON_COOKIE}=off; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
    >
      {disabled ? labels.off : labels.on}
    </button>
  );
}
