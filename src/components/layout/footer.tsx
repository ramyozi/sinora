import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";
import { UiSwitchLink } from "./ui-switch-link";
import pkg from "../../../package.json";

const REPO = "https://github.com/ramyozi/sinora";

// Liens internes (chemins localises) et externes (depot public).
const internal: Record<string, string> = {
  destinations: "/destinations",
  activities: "/activites",
  "route-planner": "/route-planner",
  events: "/events",
  journal: "/journal",
  visa: "/preparer/visa",
  budget: "/preparer/budget",
  apps: "/preparer/apps",
  phrases: "/preparer/phrases",
  timeline: "/preparer/calendrier",
  about: "/a-propos",
  privacy: "/confidentialite",
};
const external: Record<string, string> = {
  issues: `${REPO}/issues/new`,
  changelog: `${REPO}/releases`,
};

const itemClass = "text-sm text-muted transition-colors hover:text-foreground";

// Pied de page : marque, colonnes de liens, version et mentions.
export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border bg-surface border-t print:hidden">
      <Container className="py-14">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <Logo locale={locale} />
            <p className="text-muted max-w-xs text-sm">{dict.footer.tagline}</p>
          </div>

          {dict.footer.columns.map((column) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="space-y-3"
            >
              <h2 className="text-foreground text-sm font-semibold">
                {column.title}
              </h2>
              <ul className="space-y-2">
                {column.links.map((link) => {
                  const path = internal[link.slug];
                  const href = external[link.slug];
                  if (!path && !href) return null;
                  return (
                    <li key={link.slug}>
                      {path ? (
                        <Link
                          href={localizedPath(path, locale)}
                          className={itemClass}
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={href}
                          className={itemClass}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-border text-muted mt-12 flex flex-col gap-2 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} Sinora. {dict.footer.rights}
          </span>
          <UiSwitchLink to="v2" className={itemClass}>
            {dict.beta.legacy.back}
          </UiSwitchLink>
          <a
            href={`${REPO}/releases/tag/v${pkg.version}`}
            className={itemClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            {fmt(dict.footer.version, { v: pkg.version })}
          </a>
        </div>
      </Container>
    </footer>
  );
}
