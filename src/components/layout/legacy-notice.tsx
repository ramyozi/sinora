"use client";

import { usePathname } from "next/navigation";
import { uiSwitchHref } from "@/lib/ui-version";

interface Props {
  labels: { banner: string; back: string };
}

// Bandeau fixe de l'ancienne interface : elle n'est plus maintenue, et le
// lien ramène à la même page dans la nouvelle.
export function LegacyNotice({ labels }: Props) {
  const pathname = usePathname();
  return (
    <p
      role="note"
      className="bg-accent text-accent-foreground px-4 py-2 text-center text-sm font-semibold print:hidden"
    >
      {labels.banner}{" "}
      <a
        href={uiSwitchHref("v2", pathname)}
        className="underline underline-offset-2"
      >
        {labels.back}
      </a>
    </p>
  );
}
