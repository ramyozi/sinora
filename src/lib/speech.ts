"use client";

import { useSyncExternalStore } from "react";

// Lecture à voix haute en chinois avec la synthèse vocale du navigateur.
// Rien n'est envoyé à un service tiers ; le bouton n'apparaît que si le
// système dispose d'une voix chinoise.

function chineseVoice(): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return undefined;
  }
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === "zh-cn") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("zh"))
  );
}

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return () => {};
  }
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () =>
    window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

/** Vrai quand une voix chinoise est disponible sur l'appareil. */
export function useChineseSpeech(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => chineseVoice() !== undefined,
    () => false,
  );
}

export function speakChinese(text: string): void {
  const voice = chineseVoice();
  if (!voice) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(
    // Les points de suspension des phrases à compléter ne se lisent pas.
    text.replace(/[…?？!！]/g, ""),
  );
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.8;
  synth.speak(utterance);
}
