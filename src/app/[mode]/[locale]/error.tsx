"use client";

import { useEffect } from "react";
import Link from "next/link";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Page d'erreur sobre : on signale le probleme et on propose un retour propre.
// Le message reste neutre meme en prod, le digest est conserve pour debug.
export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[error-boundary]", error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6 px-5 py-20 sm:px-8 sm:py-28">
      <span className="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-medium tracking-wide text-rose-700 uppercase dark:text-rose-400">
        Erreur
      </span>
      <h1 className="text-foreground text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Quelque chose a derape.
      </h1>
      <p className="text-muted text-pretty">
        Une erreur est survenue lors du chargement. Vous pouvez reessayer ou
        revenir a l&apos;accueil.
      </p>
      {error.digest && (
        <code className="bg-surface-muted text-muted rounded-md px-2 py-1 text-xs">
          {error.digest}
        </code>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-accent text-accent-foreground hover:bg-accent-hover inline-flex h-10 items-center rounded-full px-5 text-sm font-medium transition-colors"
        >
          Reessayer
        </button>
        <Link
          href="/"
          className="border-border text-foreground hover:bg-surface-muted inline-flex h-10 items-center rounded-full border px-5 text-sm font-medium transition-colors"
        >
          Retour a l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
