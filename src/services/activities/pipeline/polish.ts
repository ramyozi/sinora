// Finition des textes issus de Wikipedia et Wikidata avant publication.

const CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
const DIRECTION_MARKS = /[\u200e\u200f\u202a-\u202e]/g;

// Parentheses de transcription en tete d'article : « (chinois simplifie :
// 北京古观象台 ; pinyin : ...) ». Utiles sur Wikipedia, du bruit dans une carte.
const TRANSCRIPTION =
  /\s*[(（][^()（）]*(chinois|chinese|pinyin|simplifi|traditionn|traditional|wade|jyutping|中文|简体|繁体)[^()（）]*[)）]/giu;

// Meme parenthese coupee par la troncature du resume (« (simplified
// Chinese:… »).
const TRUNCATED_TRANSCRIPTION =
  /\s*[(（][^()（）]*(chinois|chinese|pinyin|simplifi|traditionn|traditional|中文|简体|繁体)[^()（）]*$/iu;

/** Nettoie un texte : marques de direction, transcriptions, espaces. */
export function cleanWikiText(text: string): string {
  const cleaned = text.replace(DIRECTION_MARKS, "").replace(TRANSCRIPTION, "");
  const cut = cleaned.replace(TRUNCATED_TRANSCRIPTION, "");
  return (cut === cleaned ? cleaned : `${cut.trimEnd()}…`)
    .replace(/\s+([,.;:!?)])/g, (_, p: string) =>
      p === ":" || p === ";" || p === "!" || p === "?" ? ` ${p}` : p,
    )
    .replace(/\s{2,}/g, " ")
    .trim();
}

type Localized = { fr: string; en: string; zh: string };

function isLocalized(value: unknown): value is Localized {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Localized).fr === "string" &&
    typeof (value as Localized).en === "string" &&
    typeof (value as Localized).zh === "string"
  );
}

/**
 * Parcourt une valeur et finit chaque texte trilingue : nettoyage, et texte
 * francais repris de l'anglais quand il n'existe qu'en chinois (article
 * Wikipedia francais absent).
 */
export function polishTexts<T>(value: T): T {
  if (Array.isArray(value)) return value.map(polishTexts) as T;
  if (isLocalized(value)) {
    const en = cleanWikiText(value.en);
    let fr = cleanWikiText(value.fr);
    if (CJK.test(fr) && en && !CJK.test(en)) fr = en;
    return { ...value, fr, en, zh: value.zh.replace(DIRECTION_MARKS, "") } as T;
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, polishTexts(v)]),
    ) as T;
  }
  return value;
}

// Fin de phrase : point, point d'exclamation ou d'interrogation suivi d'un
// espace, ou ponctuation chinoise pleine chasse.
const SENTENCE_END = /[.!?](?=\s)|[。！？]/g;

/**
 * Résumé fait de phrases entières : on garde autant de phrases que la limite
 * le permet. Si la première phrase dépasse déjà la limite, on coupe sur un
 * mot, avec points de suspension.
 */
export function sentenceSummary(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  let end = 0;
  for (const match of clean.matchAll(SENTENCE_END)) {
    const stop = match.index + match[0].length;
    if (stop > max) break;
    end = stop;
  }
  if (end >= max / 4) return clean.slice(0, end).trim();
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : max).trim()}…`;
}

const SUMMARY_MAX = { fr: 220, en: 220, zh: 110 } as const;

/**
 * Remplace un résumé coupé en plein milieu (« … » final) par des phrases
 * entières tirées de la description longue, quand elle existe.
 */
export function tidySummary<
  T extends { summary: Localized; longDescription?: Localized },
>(activity: T): T {
  const long = activity.longDescription;
  if (!long) return activity;
  const summary = { ...activity.summary };
  let changed = false;
  for (const lang of ["fr", "en", "zh"] as const) {
    if (!summary[lang].endsWith("…") || !long[lang]) continue;
    const next = sentenceSummary(long[lang], SUMMARY_MAX[lang]);
    if (next !== summary[lang]) {
      summary[lang] = next;
      changed = true;
    }
  }
  return changed ? { ...activity, summary } : activity;
}
