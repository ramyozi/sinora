import type { LocalizedText } from "@/data/cities/types";
import type { Activity } from "./types";

// ============================================================================
// Lieux de loisirs dans les fiches générées
// ----------------------------------------------------------------------------
// Les sources ouvertes rangent un parc d'attractions en « parc », une station
// de ski en « à faire » et un karting n'importe où. On les reconnaît à leur
// nom et on les range dans la catégorie « Sensations et loisirs ».
// ============================================================================

interface LeisureRule {
  test: RegExp;
  sub: LocalizedText;
  indoor?: boolean;
  /** Réservé aux adultes (saut à l'élastique...). */
  adults?: boolean;
}

const RULES: LeisureRule[] = [
  {
    test: /\b(go-?)?kart(ing)?\b|卡丁车/i,
    sub: { fr: "Karting", en: "Go-karting", zh: "卡丁车" },
  },
  {
    test: /\btoboggan\b|alpine slide|summer slide|滑道/i,
    sub: { fr: "Luge sur rail", en: "Alpine slide", zh: "滑道" },
  },
  {
    test: /glass (bridge|walkway|skywalk|plank)|玻璃(桥|栈道)/i,
    sub: { fr: "Pont de verre", en: "Glass bridge", zh: "玻璃桥" },
  },
  {
    test: /\b(white ?water )?rafting\b|\bdrifting\b|漂流/i,
    sub: { fr: "Rafting", en: "Rafting", zh: "漂流" },
  },
  {
    test: /\bbungee\b|蹦极/i,
    sub: { fr: "Saut à l'élastique", en: "Bungee jumping", zh: "蹦极" },
    adults: true,
  },
  {
    test: /\bzip ?line\b|滑索/i,
    sub: { fr: "Tyrolienne", en: "Zip line", zh: "滑索" },
  },
  {
    test: /escape (room|game)|密室/i,
    sub: { fr: "Salle d'évasion", en: "Escape room", zh: "密室逃脱" },
    indoor: true,
  },
  {
    test: /murder mystery|剧本杀/i,
    sub: { fr: "Jeu d'enquête", en: "Murder mystery game", zh: "剧本杀" },
    indoor: true,
  },
  {
    test: /water ?park|水上乐园/i,
    sub: { fr: "Parc aquatique", en: "Water park", zh: "水上乐园" },
  },
  {
    test: /\bski (field|resort|area)\b|滑雪场/i,
    sub: { fr: "Station de ski", en: "Ski area", zh: "滑雪场" },
  },
  {
    test: /amusement (park|land)|\btheme park\b|happy valley|fanta ?wild|disneyland|universal studios|chimelong (paradise|ocean kingdom)|游乐园|欢乐谷|方特/i,
    sub: { fr: "Parc d'attractions", en: "Amusement park", zh: "游乐园" },
  },
];

// Noms qui ressemblent à un parc d'attractions sans en être un.
const NOT_LEISURE =
  /cultural theme park|cat theme park|aircraft carrier|safari|circus|museum|pagoda|temple|tianjin water park/i;

/** Sous-catégorie de loisir reconnue dans le nom, ou rien. */
export function leisureRule(activity: Activity): LeisureRule | undefined {
  const name = `${activity.title.en} ${activity.title.zh}`;
  if (NOT_LEISURE.test(name)) return undefined;
  return RULES.find((r) => r.test.test(name));
}

/**
 * Range une fiche générée dans « Sensations et loisirs » quand son nom désigne
 * un lieu de loisirs. Les fiches écrites à la main gardent leur catégorie.
 */
export function withLeisure(activity: Activity): Activity {
  if (activity.source !== "generated" || activity.category === "thrill")
    return activity;
  const rule = leisureRule(activity);
  if (!rule) return activity;
  return {
    ...activity,
    category: "thrill",
    subCategory: rule.sub,
    ...(rule.indoor && {
      setting: "indoor" as const,
      weatherSensitivity: "none" as const,
      rainCompatible: true,
    }),
    ...(rule.adults && { familyFriendly: false }),
  };
}
