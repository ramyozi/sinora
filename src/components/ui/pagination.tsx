"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageWindow } from "@/lib/pagination";
import { cn } from "@/lib/cn";

export interface PaginationLabels {
  nav: string;
  previous: string;
  next: string;
  page: string;
}

// Navigation entre pages : de vrais liens (partageables, retour arrière),
// qui ramènent en haut de la liste via son ancre.
export function Pagination({
  page,
  totalPages,
  anchor,
  labels,
}: {
  page: number;
  totalPages: number;
  /** id de l'élément vers lequel revenir en changeant de page. */
  anchor: string;
  labels: PaginationLabels;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const next = new URLSearchParams(searchParams.toString());
    if (p === 1) next.delete("page");
    else next.set("page", String(p));
    const qs = next.toString();
    return `${pathname}${qs ? `?${qs}` : ""}#${anchor}`;
  };
  const base =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors";

  return (
    <nav aria-label={labels.nav} className="flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        <li>
          {page > 1 ? (
            <Link
              href={href(page - 1)}
              className={cn(
                base,
                "border-border bg-surface hover:border-accent/40",
              )}
              aria-label={labels.previous}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Link>
          ) : (
            <span
              className={cn(base, "border-border text-muted opacity-50")}
              aria-hidden
            >
              <ChevronLeft className="size-4" />
            </span>
          )}
        </li>
        <li className="text-foreground px-3 text-sm font-medium tabular-nums sm:hidden">
          {page} / {totalPages}
        </li>
        {pageWindow(page, totalPages).map((p, i) =>
          p === "…" ? (
            <li
              key={`gap-${i}`}
              className="text-muted hidden px-1 sm:block"
              aria-hidden
            >
              …
            </li>
          ) : (
            <li key={p} className="hidden sm:block">
              <Link
                href={href(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={labels.page.replace("{n}", String(p))}
                className={cn(
                  base,
                  p === page
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface text-foreground hover:border-accent/40",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link
              href={href(page + 1)}
              className={cn(
                base,
                "border-border bg-surface hover:border-accent/40",
              )}
              aria-label={labels.next}
            >
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <span
              className={cn(base, "border-border text-muted opacity-50")}
              aria-hidden
            >
              <ChevronRight className="size-4" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
