import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { UiVersion } from "@/lib/ui-version";
import { localizedPath } from "@/lib/navigation";
import { Container } from "@/components/ui/container";

/**
 * Cadre commun des pages « Préparer » : en-tête puis contenu. Dans la bêta
 * 2.0, l'en-tête devient un bandeau marine avec retour vers le tableau de
 * préparation.
 */
export function PretripShell({
  ui,
  locale,
  title,
  summary,
  extra,
  backLabel,
  children,
}: {
  ui: UiVersion;
  locale: Locale;
  title: string;
  summary: string;
  extra?: React.ReactNode;
  /** Absent sur le tableau de préparation lui-même. */
  backLabel?: string;
  children: React.ReactNode;
}) {
  if (ui === "v2") {
    return (
      <>
        <section className="s-gnavy">
          <div className="s-wrap pt-[22px] pb-5 lg:pt-10 lg:pb-8">
            {backLabel ? (
              <Link
                href={localizedPath("/preparer", locale)}
                className="s-sm mb-2 inline-flex items-center gap-1 font-semibold text-white"
              >
                <ChevronLeft className="size-4" aria-hidden />
                {backLabel}
              </Link>
            ) : null}
            <h1 className="s-h1">{title}</h1>
            <p className="s-sm mt-1.5 max-w-2xl text-[#b9c6da]">{summary}</p>
          </div>
        </section>
        <div className="s-wrap space-y-10 pt-5 pb-10">
          {extra ? <div className="max-w-2xl">{extra}</div> : null}
          {children}
        </div>
      </>
    );
  }
  return (
    <Container className="space-y-14 py-16 sm:py-20">
      <header className="max-w-2xl">
        <h1 className="text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="text-muted mt-3 text-pretty">{summary}</p>
        {extra}
      </header>
      {children}
    </Container>
  );
}
