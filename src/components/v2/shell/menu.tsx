"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu as MenuIcon, Settings2, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { LocaleSwitcher } from "@/components/layout/locale-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { uiSwitchHref } from "@/lib/ui-version";
import type { NavItem } from "./nav-items";
import { NavGlyph } from "./icons";
import { SeasonToggle } from "@/components/v2/season/season-toggle";
import { trackEvent } from "@/lib/analytics";

interface Props {
  locale: Locale;
  items: NavItem[];
  labels: {
    menu: string;
    settings: string;
    close: string;
    theme: string;
    language: string;
    report: string;
    legacy: { title: string; note: string; open: string };
  };
  reportHref: string;
  season: {
    disabled: boolean;
    labels: { title: string; on: string; off: string };
  };
}

// Sur mobile, menu complet : toutes les rubriques, langue, thème et retour à
// l'interface actuelle. Sur grand écran, les rubriques sont déjà dans
// l'en-tête : le même panneau ne garde que les réglages.
// Panneau modal natif (<dialog>).
export function Menu({ locale, items, labels, reportHref, season }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="s-ib s-only-m"
        aria-label={labels.menu}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon className="size-6" aria-hidden />
      </button>
      <button
        type="button"
        className="s-ib s-only-d px-2"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Settings2 className="size-5" aria-hidden />
        {labels.settings}
      </button>
      <dialog
        ref={ref}
        lang={locale}
        aria-labelledby="s-menu-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(360px,100vw)] max-w-none border-l border-[var(--s-bd)] bg-[var(--s-card)] p-0 text-[var(--s-txt)] backdrop:bg-[rgba(11,30,59,.45)]"
      >
        <div className="flex h-14 items-center justify-between pl-4">
          <span id="s-menu-title" className="s-h3">
            <span className="s-only-m">{labels.menu}</span>
            <span className="s-only-d">{labels.settings}</span>
          </span>
          <button
            type="button"
            className="s-ib"
            aria-label={labels.close}
            onClick={() => setOpen(false)}
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>
        <nav className="s-stack s-only-m border-y border-[var(--s-sb)]">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="s-lrow"
              onClick={() => setOpen(false)}
            >
              <span className="flex items-center gap-3 font-semibold">
                <NavGlyph icon={item.icon} />
                {item.label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="s-b">{labels.language}</span>
            <LocaleSwitcher current={locale} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="s-b">{labels.theme}</span>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="s-b">{season.labels.title}</span>
            <SeasonToggle disabled={season.disabled} labels={season.labels} />
          </div>
        </div>
        <div className="space-y-2 border-t border-[var(--s-sb)] p-4">
          <p className="s-b">{labels.legacy.title}</p>
          <p className="s-sm s-mut">{labels.legacy.note}</p>
          <a
            href={uiSwitchHref("v1", pathname)}
            className="s-btn2 w-full"
            onClick={() =>
              trackEvent({ name: "ui_switch", props: { to: "v1" } })
            }
          >
            {labels.legacy.open}
          </a>
          <a
            href={reportHref}
            target="_blank"
            rel="noopener noreferrer"
            className="s-sm s-mut block py-2 text-center underline"
          >
            {labels.report}
          </a>
        </div>
      </dialog>
    </>
  );
}
