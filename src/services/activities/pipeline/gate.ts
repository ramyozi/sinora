import type { LocalizedText } from "../../../data/cities/types";
import type { Activity } from "../../../data/activities/types";
import { isExcludedGenerated } from "../../../data/activities/excluded";
import { fallbackSummary, mostlyCjk, repairGenerated } from "./enrich";
import { sentenceSummary, tidySummary } from "./polish";

// ============================================================================
// Derniere passe sur les activites generees d'une ville
// ----------------------------------------------------------------------------
// Appliquee a chaque fichier apres generation (et a la reprise des fichiers
// existants, sans reseau). Elle garantit ce que verifient les tests du
// catalogue, quelle que soit la source du lieu.
// ============================================================================

const CJK = /[\u4e00-\u9fff]/;
const LATIN = /[a-z]/i;
const TRANSCRIPTION = /chinois simplifi|chinese:|pinyin/i;

// Zones proches d'une ville mais hors de Chine continentale : leurs lieux
// ne se visitent pas depuis la ville (Kinmen, administree par Taiwan, est a
// quelques kilometres de Xiamen).
const OUTSIDE_ZONES = [
  {
    name: "Kinmen",
    latMin: 24.35,
    latMax: 24.53,
    lngMin: 118.2,
    lngMax: 118.5,
  },
];

export function outsideMainland({ lat, lng }: { lat: number; lng: number }): boolean {
  return OUTSIDE_ZONES.some(
    (z) =>
      lat >= z.latMin && lat <= z.latMax && lng >= z.lngMin && lng <= z.lngMax,
  );
}

function hasLatinName(text: string): boolean {
  return LATIN.test(text) && !mostlyCjk(text);
}

export function gateCityActivities(
  list: Activity[],
  cityName: LocalizedText,
): Activity[] {
  const seen = new Set<string>();
  const out: Activity[] = [];
  for (const raw of list) {
    if (isExcludedGenerated(raw.slug)) continue;
    if (outsideMainland(raw.coordinates)) continue;
    // Sans nom en alphabet latin, le lieu n'a ni titre francais ni anglais
    // lisible (slug "gen--1234567") : on l'ecarte.
    if (!hasLatinName(raw.title.en) || raw.slug.startsWith("gen--")) continue;
    // Titre chinois absent ou en alphabet latin : la fiche chinoise serait
    // fausse.
    if (!CJK.test(raw.title.zh)) continue;

    let a = repairGenerated(raw, cityName);
    if (!hasLatinName(a.title.fr) || CJK.test(a.title.fr)) {
      a = { ...a, title: { ...a.title, fr: a.title.en } };
    }
    // Resume qui recopie une transcription ("chinois simplifie : ...").
    const fallback = fallbackSummary(a.subCategory, cityName);
    if (TRANSCRIPTION.test(a.summary.fr)) {
      a = { ...a, summary: { ...a.summary, fr: fallback.fr } };
    }
    if (TRANSCRIPTION.test(a.summary.en)) {
      a = { ...a, summary: { ...a.summary, en: fallback.en } };
    }
    a = tidySummary(a);
    // Premiere phrase longue : la carte coupe deja l'affichage, on garde la
    // phrase entiere plutot qu'un texte tronque.
    const long = a.longDescription;
    if (long) {
      const summary = { ...a.summary };
      for (const lang of ["fr", "en"] as const) {
        if (summary[lang].endsWith("…") && long[lang]) {
          summary[lang] = sentenceSummary(long[lang], 420);
        }
      }
      a = { ...a, summary };
    }

    // Un seul lieu par titre dans la ville (le mieux note, la liste etant
    // triee par score).
    const key = a.title.en.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}
