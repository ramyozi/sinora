"use client";

import { usePathname, useRouter } from "next/navigation";
import { startNavProgress } from "@/lib/nav-progress";

// Choix de la ville : change le paramètre `city` et revient à la page 1.
export function CitySelect({
  cities,
  current,
  label,
  allLabel,
}: {
  cities: { slug: string; name: string }[];
  current: string;
  label: string;
  allLabel: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <select
      aria-label={label}
      value={current}
      className="s-field h-[46px] min-w-0 cursor-pointer pr-8 text-[var(--s-txt)] sm:w-56"
      onChange={(e) => {
        // Lus au moment du choix : la liste sans filtre est servie en version
        // fixe, sans paramètres connus au rendu.
        const next = new URLSearchParams(window.location.search);
        next.delete("page");
        if (e.target.value) next.set("city", e.target.value);
        else next.delete("city");
        const qs = next.toString();
        startNavProgress();
        router.push(qs ? `${pathname}?${qs}` : pathname);
      }}
    >
      <option value="">{allLabel}</option>
      {cities.map((c) => (
        <option key={c.slug} value={c.slug}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
