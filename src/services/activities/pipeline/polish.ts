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
