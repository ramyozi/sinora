"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, type NavItem } from "./nav-items";
import { NavGlyph } from "./icons";

// Barre d'onglets fixe en bas de l'écran, sur mobile et tablette.
export function TabBar({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="s-tabbar print:hidden">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item, pathname) ? "page" : undefined}
        >
          <NavGlyph icon={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
