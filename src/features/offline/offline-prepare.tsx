"use client";

import { useState } from "react";
import { CloudDownload, CloudCheck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt } from "@/lib/format";
import {
  offlineSupported,
  prepareOffline,
  readOfflineMeta,
  writeOfflineMeta,
  type OfflineMeta,
} from "./prepare";
import { trackEvent } from "@/lib/analytics";

function formatSize(bytes: number, locale: Locale): string {
  const mb = bytes / (1024 * 1024);
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: mb >= 1 ? "megabyte" : "kilobyte",
    maximumFractionDigits: 1,
  }).format(mb >= 1 ? mb : bytes / 1024);
}

/** Bouton « Préparer pour le hors ligne » d'un voyage du carnet. */
export function OfflinePrepare({
  tripId,
  urls,
  locale,
  dict,
}: {
  tripId: string;
  urls: string[];
  locale: Locale;
  dict: Dictionary;
}) {
  const t = dict.offline.prepare;
  // Rendu côté navigateur uniquement : la vue du voyage attend le chargement
  // du carnet (localStorage) avant de s'afficher.
  const [supported] = useState(offlineSupported);
  const [meta, setMeta] = useState<OfflineMeta | null>(() =>
    readOfflineMeta(tripId),
  );
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [failed, setFailed] = useState(0);

  async function run() {
    setFailed(0);
    setProgress([0, urls.length]);
    const result = await prepareOffline(urls, (done, total) =>
      setProgress([done, total]),
    );
    const next = {
      preparedAt: new Date().toISOString(),
      bytes: result.bytes,
      pages: result.pages,
    };
    writeOfflineMeta(tripId, next);
    setMeta(next);
    setFailed(result.failed);
    setProgress(null);
    if (result.pages > 0) trackEvent({ name: "trip_offline_ready" });
  }

  if (!supported) {
    return <p className="text-muted text-xs">{t.unsupported}</p>;
  }

  const busy = progress !== null;
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        title={t.hint}
        className="border-border text-foreground hover:border-accent/40 hover:text-accent inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors disabled:opacity-60"
      >
        {meta && !busy ? (
          <CloudCheck className="text-jade size-4" aria-hidden />
        ) : (
          <CloudDownload className="size-4" aria-hidden />
        )}
        {busy
          ? fmt(t.progress, { done: progress[0], total: progress[1] })
          : meta
            ? t.update
            : t.button}
      </button>
      <p className="text-muted text-xs" aria-live="polite">
        {meta && !busy
          ? `${t.ready}. ${fmt(t.details, {
              date: new Date(meta.preparedAt).toLocaleDateString(locale),
              size: formatSize(meta.bytes, locale),
            })}`
          : !busy
            ? t.hint
            : null}
        {failed > 0 && !busy ? ` ${fmt(t.failed, { n: failed })}` : null}
      </p>
    </div>
  );
}
