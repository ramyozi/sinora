"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { UI_COOKIE_MAX_AGE, UI_INVITE_COOKIE, uiSwitchHref } from "@/lib/ui-version";

interface Props {
  labels: { invite: string; inviteAction: string; dismiss: string };
}

// Bandeau fin sous l'en-tête de l'interface actuelle : propose la bêta, se
// referme pour de bon d'un clic.
export function BetaInvite({ labels }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  if (!open) return null;

  function dismiss() {
    document.cookie = `${UI_INVITE_COOKIE}=off; path=/; max-age=${UI_COOKIE_MAX_AGE}; samesite=lax`;
    setOpen(false);
  }

  return (
    <div
      role="region"
      aria-label={labels.inviteAction}
      className="border-border bg-surface-muted border-b print:hidden"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 text-sm">
        <p className="text-muted min-w-0 flex-1">
          {labels.invite}{" "}
          <a
            href={uiSwitchHref("v2", pathname)}
            className="text-accent font-semibold underline-offset-2 hover:underline"
          >
            {labels.inviteAction}
          </a>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={labels.dismiss}
          className="text-muted hover:text-foreground grid size-8 shrink-0 place-items-center rounded-full"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
