"use client";

import { usePathname } from "next/navigation";
import { uiSwitchHref } from "@/lib/ui-version";

interface Props {
  labels: { marquee: string; inviteAction: string };
}

// Bandeau permanent sous l'en-tête de l'interface actuelle : un message
// défile de droite à gauche et tout le bandeau mène à la bêta. Le
// défilement s'arrête au survol, au focus et pour qui réduit les animations.
export function BetaInvite({ labels }: Props) {
  const pathname = usePathname();
  return (
    <a
      href={uiSwitchHref("v2", pathname)}
      className="beta-marquee bg-accent text-accent-foreground block overflow-hidden text-sm font-semibold print:hidden"
    >
      <span className="beta-marquee-track">
        {Array.from({ length: 8 }, (_, copy) => (
          // Seule la première copie est lue par les lecteurs d'écran.
          <span
            key={copy}
            className="beta-marquee-item"
            aria-hidden={copy > 0 || undefined}
          >
            {labels.marquee}{" "}
            <span className="underline underline-offset-2">
              {labels.inviteAction}
            </span>
          </span>
        ))}
      </span>
    </a>
  );
}
