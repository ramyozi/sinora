"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Search, Volume2, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  phraseCategories,
  phrases,
  type Phrase,
  type PhraseCategory,
} from "@/data/pretrip/phrases";
import { matchesPhrase } from "@/data/pretrip/phrase-search";
import { speakChinese, useChineseSpeech } from "@/lib/speech";
import { cn } from "@/lib/cn";

// Phrases utiles : recherche, filtre par thème, écoute et affichage en grand
// pour montrer l'écran à son interlocuteur.
export function PhrasesExplorer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.pretrip.phrases;
  const canSpeak = useChineseSpeech();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PhraseCategory | "all">("all");
  const [shown, setShown] = useState<Phrase | null>(null);

  const visible = useMemo(
    () =>
      phrases.filter(
        (p) =>
          (category === "all" || p.category === category) &&
          matchesPhrase(p, query, locale),
      ),
    [category, query, locale],
  );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <label className="relative block max-w-md">
          <span className="sr-only">{t.search}</span>
          <Search
            className="text-muted pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            className="border-border bg-surface text-foreground placeholder:text-muted focus-visible:ring-accent w-full rounded-full border py-2.5 pr-4 pl-10 text-sm focus:outline-none focus-visible:ring-2"
          />
        </label>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t.search}
        >
          {(["all", ...phraseCategories] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === category}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                c === category
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-surface text-foreground hover:bg-surface-muted",
              )}
            >
              {c === "all" ? t.all : t.categories[c]}
            </button>
          ))}
        </div>
        <p className="text-muted text-xs" aria-live="polite">
          {visible.length === 1
            ? t.countOne
            : t.count.replace("{n}", String(visible.length))}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-card border-border text-muted border border-dashed p-8 text-center text-sm">
          {t.noResult}
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {visible.map((phrase) => (
            <li
              key={phrase.slug}
              className="group rounded-card border-border bg-surface flex items-center gap-3 border p-3 transition-shadow hover:shadow-sm sm:flex-col sm:items-stretch sm:p-5"
            >
              {/* Sur mobile, une ligne par phrase : texte à gauche, boutons
                  à droite. Carte complète à partir de la tablette. */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <p
                    lang="zh-CN"
                    className="text-foreground text-xl font-semibold sm:text-3xl"
                  >
                    {phrase.hanzi}
                  </p>
                  <span className="bg-surface-muted text-muted mt-1 hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] sm:inline">
                    {t.categories[phrase.category]}
                  </span>
                </div>
                <p className="text-accent font-mono text-xs sm:mt-1 sm:text-sm">
                  {phrase.pinyin}
                </p>
                <p className="text-muted mt-0.5 flex-1 text-sm sm:mt-2">
                  {phrase.meaning[locale]}
                </p>
              </div>
              <div className="flex shrink-0 gap-2 sm:mt-4">
                {canSpeak && (
                  <button
                    type="button"
                    onClick={() => speakChinese(phrase.hanzi)}
                    className="border-border text-foreground hover:bg-surface-muted inline-flex size-10 items-center justify-center gap-1.5 rounded-full border text-xs font-medium sm:size-auto sm:px-3 sm:py-1.5"
                    aria-label={`${t.listen} : ${phrase.meaning[locale]}`}
                  >
                    <Volume2 className="size-4 sm:size-3.5" aria-hidden />
                    <span className="hidden sm:inline">{t.listen}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShown(phrase)}
                  className="border-border text-foreground hover:bg-surface-muted inline-flex size-10 items-center justify-center gap-1.5 rounded-full border text-xs font-medium sm:size-auto sm:px-3 sm:py-1.5"
                  aria-label={`${t.show} : ${phrase.meaning[locale]}`}
                >
                  <Maximize2 className="size-4 sm:size-3.5" aria-hidden />
                  <span className="hidden sm:inline">{t.show}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ShowDialog
        phrase={shown}
        locale={locale}
        dict={dict}
        canSpeak={canSpeak}
        onClose={() => setShown(null)}
      />
    </div>
  );
}

function ShowDialog({
  phrase,
  locale,
  dict,
  canSpeak,
  onClose,
}: {
  phrase: Phrase | null;
  locale: Locale;
  dict: Dictionary;
  canSpeak: boolean;
  onClose: () => void;
}) {
  const t = dict.pretrip.phrases;
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (phrase && !dialog.open) dialog.showModal();
    if (!phrase && dialog.open) dialog.close();
  }, [phrase]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={phrase?.meaning[locale] ?? t.show}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-black backdrop:bg-black/60"
    >
      {phrase && (
        <div className="flex h-full flex-col p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-neutral-600">{t.showHint}</p>
            <button
              type="button"
              onClick={onClose}
              className="grid size-10 place-items-center rounded-full bg-neutral-100 text-neutral-800"
              aria-label={t.close}
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <p
              lang="zh-CN"
              className="text-6xl leading-tight font-bold break-words sm:text-8xl"
            >
              {phrase.hanzi}
            </p>
            <p className="font-mono text-2xl text-neutral-600">
              {phrase.pinyin}
            </p>
            <p className="text-lg text-neutral-500">{phrase.meaning[locale]}</p>
          </div>
          {canSpeak && (
            <button
              type="button"
              onClick={() => speakChinese(phrase.hanzi)}
              className="mx-auto inline-flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-6 text-sm font-semibold text-white"
            >
              <Volume2 className="size-4" aria-hidden />
              {t.listen}
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}
