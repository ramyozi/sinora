"use client";

import { usePathname } from "next/navigation";
import { uiSwitchHref, type UiVersion } from "@/lib/ui-version";

// Lien qui change d'interface en restant sur la page en cours.
export function UiSwitchLink({
  to,
  className,
  children,
}: {
  to: UiVersion;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <a href={uiSwitchHref(to, pathname)} className={className}>
      {children}
    </a>
  );
}
