"use client";

import Link from "next/link";
import { Volume2 } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Phrase } from "@/data/pretrip/phrases";
import { localizedPath } from "@/lib/navigation";
import { speakChinese, useChineseSpeech } from "@/lib/speech";

/** Quelques phrases utiles sur place, avec écoute quand l'appareil le permet. */
export function PlacePhrases({
  phrases,
  locale,
  dict,
}: {
  phrases: Phrase[];
  locale: Locale;
  dict: Dictionary;
}) {
  const canSpeak = useChineseSpeech();
  const t = dict.beta.phrasesHere;
  if (phrases.length === 0) return null;

  return (
    <section aria-labelledby="phrases-here" className="s-card mt-6 p-4">
      <h2 id="phrases-here" className="s-h2">
        {t.title}
      </h2>
      <ul className="mt-3 divide-y divide-[var(--s-bd)]">
        {phrases.map((p) => (
          <li key={p.slug} className="flex items-center gap-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p lang="zh-CN" className="s-hz text-xl leading-tight">
                {p.hanzi}
              </p>
              <p className="s-sm text-[var(--s-mut)]">
                <span lang="zh-Latn-pinyin">{p.pinyin}</span>
                {locale !== "zh" ? ` · ${p.meaning[locale]}` : null}
              </p>
            </div>
            {canSpeak ? (
              <button
                type="button"
                onClick={() => speakChinese(p.hanzi)}
                className="s-btn2 shrink-0"
                aria-label={`${dict.pretrip.phrases.listen} : ${p.meaning[locale]}`}
              >
                <Volume2 className="size-[18px]" aria-hidden />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      <Link
        href={localizedPath("/preparer/phrases", locale)}
        className="s-sm mt-2 inline-block font-semibold text-[var(--s-red-text)] underline underline-offset-2"
      >
        {t.all}
      </Link>
    </section>
  );
}
