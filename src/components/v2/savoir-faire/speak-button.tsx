"use client";

import { Volume2 } from "lucide-react";
import { speakChinese, useChineseSpeech } from "@/lib/speech";

/** Lit le mot à voix haute, si l'appareil a une voix chinoise. */
export function SpeakButton({ text, label }: { text: string; label: string }) {
  const canSpeak = useChineseSpeech();
  if (!canSpeak) return null;
  return (
    <button
      type="button"
      className="sf-speak"
      aria-label={`${label} : ${text}`}
      onClick={() => speakChinese(text)}
    >
      <Volume2 className="size-4" aria-hidden />
    </button>
  );
}
