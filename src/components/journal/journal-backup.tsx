"use client";

import { useRef, useState } from "react";
import { Download, ShieldCheck, Upload } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  exportJournal,
  parseJournalExport,
  useJournalStore,
  type JournalExport,
} from "@/features/travel-journal";
import { localTodayIso } from "@/lib/format";

// Sauvegarde du carnet : tout vit dans le navigateur, l'export JSON est le
// seul moyen de le garder ou de le passer sur un autre appareil.
export function JournalBackup({ dict }: { dict: Dictionary }) {
  const b = dict.journal.backup;
  const hydrateFromImport = useJournalStore((s) => s.hydrateFromImport);
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<JournalExport | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  function download() {
    const data = exportJournal(useJournalStore.getState());
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `sinora-carnet-${localTodayIso()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function onFile(file: File | undefined) {
    setMessage(null);
    if (!file) return;
    const parsed = parseJournalExport(await file.text());
    if (input.current) input.current.value = "";
    if (!parsed) {
      setMessage({ ok: false, text: b.invalid });
      return;
    }
    setPending(parsed);
  }

  function confirmImport() {
    if (!pending) return;
    hydrateFromImport(pending.data);
    setPending(null);
    setMessage({ ok: true, text: b.imported });
  }

  return (
    <section className="rounded-card border-border bg-surface-muted border p-4 sm:p-5">
      <h2 className="text-foreground flex items-center gap-2 text-sm font-semibold">
        <ShieldCheck className="text-jade size-4" />
        {dict.journal.privacy.title}
      </h2>
      <p className="text-muted mt-1 text-sm">{b.body}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={download}
          className="border-border bg-surface text-foreground hover:border-accent/40 inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors"
        >
          <Download className="size-4" />
          {b.export}
        </button>
        <label className="border-border bg-surface text-foreground hover:border-accent/40 focus-within:ring-accent inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-within:ring-2">
          <Upload className="size-4" />
          {b.import}
          <input
            ref={input}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
      </div>

      {pending && (
        <div
          role="alertdialog"
          aria-label={b.import}
          className="border-accent/30 bg-surface mt-4 rounded-lg border p-3"
        >
          <p className="text-foreground text-sm">{b.confirm}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirmImport}
              className="bg-accent text-accent-foreground hover:bg-accent-hover inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium"
            >
              {b.confirmYes}
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="text-muted hover:text-foreground inline-flex h-9 items-center px-3 text-sm"
            >
              {b.cancel}
            </button>
          </div>
        </div>
      )}

      {message && (
        <p
          role="status"
          className={`mt-3 text-sm ${message.ok ? "text-jade" : "text-accent"}`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
