import type { Locale } from "@/i18n/config";
import { fmt } from "@/lib/format";

const INTL: Record<Locale, string> = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" };

/** Nom du mois (1 à 12) dans la langue demandée. */
export function monthName(
  month: number,
  locale: Locale,
  style: "long" | "short" = "long",
): string {
  return new Intl.DateTimeFormat(INTL[locale], {
    month: style,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2027, month - 1, 1)));
}

/**
 * Regroupe des mois en plages qui se suivent, en passant d'une année à
 * l'autre : [12, 1, 2] donne une seule plage, de décembre à février.
 */
export function monthRanges(months: number[]): [number, number][] {
  const set = new Set(months);
  if (set.size === 0) return [];
  if (set.size === 12) return [[1, 12]];
  const prev = (m: number) => (m === 1 ? 12 : m - 1);
  const next = (m: number) => (m === 12 ? 1 : m + 1);
  const starts = [...set]
    .filter((m) => !set.has(prev(m)))
    .sort((a, b) => a - b);
  return starts.map((start) => {
    let end = start;
    while (set.has(next(end))) end = next(end);
    return [start, end];
  });
}

/** « mars à mai », « Toute l'année », « mars à mai, septembre à novembre ». */
export function formatSeason(
  months: number[],
  locale: Locale,
  labels: { allYear: string; monthRange: string },
): string {
  if (new Set(months).size === 12) return labels.allYear;
  const text = monthRanges(months)
    .map(([a, b]) =>
      a === b
        ? monthName(a, locale)
        : fmt(labels.monthRange, {
            a: monthName(a, locale),
            b: monthName(b, locale),
          }),
    )
    .join(locale === "zh" ? "、" : ", ");
  return locale === "zh" ? text : text.charAt(0).toUpperCase() + text.slice(1);
}

/** Texte de recherche sans accents ni tons, en minuscules. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Vrai si chaque mot de la requête apparaît dans le texte indexé. */
export function matchesQuery(haystack: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = normalize(haystack);
  const compact = hay.replace(/\s+/g, "");
  return words.every((w) => hay.includes(w) || compact.includes(w));
}

export interface ScreenPoint {
  id: string;
  x: number;
  y: number;
}

/**
 * Regroupe les points trop proches à l'écran. Le premier point de chaque
 * groupe le représente ; `priority` passe en tête (le point choisi reste
 * visible).
 */
export function groupClose(
  points: ScreenPoint[],
  radius: number,
  priority?: string,
): { lead: string; members: string[] }[] {
  const ordered = [...points].sort((a, b) =>
    a.id === priority ? -1 : b.id === priority ? 1 : 0,
  );
  const groups: { lead: ScreenPoint; members: string[] }[] = [];
  for (const p of ordered) {
    const near = groups.find(
      (g) => Math.hypot(g.lead.x - p.x, g.lead.y - p.y) < radius,
    );
    if (near) near.members.push(p.id);
    else groups.push({ lead: p, members: [p.id] });
  }
  return groups.map((g) => ({ lead: g.lead.id, members: g.members }));
}

/** Premier mois de la prochaine saison après `month`, ou null si toute l'année. */
export function nextSeasonStart(
  months: number[],
  month: number,
): number | null {
  const starts = monthRanges(months)
    .filter(([a, b]) => !(a === 1 && b === 12))
    .map(([a]) => a);
  if (starts.length === 0) return null;
  return starts
    .map((m) => ({ m, gap: (m - month + 12) % 12 || 12 }))
    .sort((x, y) => x.gap - y.gap)[0].m;
}
