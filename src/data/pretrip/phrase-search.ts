import type { Locale } from "@/i18n/config";
import type { Phrase } from "./phrases";

/** Minuscules sans accents ni tons, pour chercher « xiexie » ou « cafe ». */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();
}

export function matchesPhrase(
  phrase: Phrase,
  query: string,
  locale: Locale,
): boolean {
  const q = normalize(query);
  if (!q) return true;
  const compactQ = q.replace(/\s+/g, "");
  return (
    phrase.hanzi.includes(query.trim()) ||
    normalize(phrase.pinyin).replace(/\s+/g, "").includes(compactQ) ||
    matchesWords(normalize(phrase.meaning[locale]), q)
  );
}

/**
 * Chaque mot de la requête doit apparaître, au radical près : « allergie »
 * trouve « allergique ».
 */
function matchesWords(text: string, query: string): boolean {
  return query.split(" ").every((word) => {
    if (text.includes(word)) return true;
    if (word.length < 5) return false;
    return text.includes(word.slice(0, Math.max(5, word.length - 2)));
  });
}
