import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";

export type NavIcon =
  "home" | "cities" | "agenda" | "todo" | "crafts" | "trip" | "prepare";

export interface NavItem {
  icon: NavIcon;
  label: string;
  href: string;
  /** Préfixe de chemin qui rend l'entrée active. */
  match: string;
  exact?: boolean;
}

/** Onglets du bas sur mobile. */
export function tabItems(locale: Locale, dict: Dictionary): NavItem[] {
  const n = dict.beta.nav;
  const item = (icon: NavIcon, label: string, path: string, exact = false) => ({
    icon,
    label,
    href: localizedPath(path, locale),
    match: localizedPath(path, locale),
    exact,
  });
  return [
    item("home", n.home, "/", true),
    item("cities", n.cities, "/destinations"),
    item("agenda", n.agenda, "/events"),
    item("todo", n.todo, "/activites"),
    item("trip", n.trip, "/journal"),
  ];
}

/** Liens de l'en-tête sur grand écran. */
export function headerItems(locale: Locale, dict: Dictionary): NavItem[] {
  const n = dict.beta.nav;
  const item = (icon: NavIcon, label: string, path: string) => ({
    icon,
    label,
    href: localizedPath(path, locale),
    match: localizedPath(path, locale),
  });
  return [
    item("cities", n.cities, "/destinations"),
    item("agenda", n.agenda, "/events"),
    item("todo", n.todo, "/activites"),
    item("crafts", n.crafts, "/savoir-faire"),
    item("prepare", n.prepare, "/preparer"),
    item("trip", n.myTrip, "/journal"),
  ];
}

export function isActive(item: NavItem, pathname: string): boolean {
  if (item.exact) return pathname === item.match;
  return pathname === item.match || pathname.startsWith(`${item.match}/`);
}
