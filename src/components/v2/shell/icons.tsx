import {
  CalendarDays,
  ClipboardCheck,
  House,
  MapPinned,
  Palette,
  Route,
  Sparkles,
} from "lucide-react";
import type { NavIcon } from "./nav-items";

const ICONS = {
  home: House,
  cities: MapPinned,
  agenda: CalendarDays,
  todo: Sparkles,
  crafts: Palette,
  trip: Route,
  prepare: ClipboardCheck,
} satisfies Record<NavIcon, unknown>;

export function NavGlyph({ icon }: { icon: NavIcon }) {
  const Icon = ICONS[icon];
  return <Icon className="size-[22px]" strokeWidth={2} aria-hidden />;
}

/** Pictogramme Sinora sur pastille rouge. */
export function SinoraMark() {
  return (
    <span className="s-logo">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden>
        <circle cx="17" cy="6.5" r="2.5" fill="currentColor" />
        <path
          d="M2 20.5 L8 9 L12.5 17 L15.5 11.5 L22 20.5 Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}
