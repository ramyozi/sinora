import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { fmt } from "@/lib/format";
import { UiSwitchLink } from "@/components/layout/ui-switch-link";
import pkg from "../../../../package.json";
import { REPORT_HREF } from "./header";

// Pied de page sobre : liens utiles, crédits, version, retour à l'interface
// actuelle.
export function V2Footer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const year = new Date().getFullYear();
  return (
    <footer className="s-foot print:hidden">
      <div className="s-wrap space-y-2 !px-0">
        <p className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href={localizedPath("/a-propos", locale)}>
            {dict.beta.sources}
          </Link>
          <Link href={localizedPath("/confidentialite", locale)}>
            {
              dict.footer.columns
                .flatMap((c) => c.links)
                .find((l) => l.slug === "privacy")?.label
            }
          </Link>
          <UiSwitchLink to="v1">{dict.beta.back}</UiSwitchLink>
          <a href={REPORT_HREF} target="_blank" rel="noopener noreferrer">
            {dict.beta.report}
          </a>
        </p>
        <p>
          © {year} Sinora. {dict.footer.rights}{" "}
          {fmt(dict.footer.version, { v: pkg.version })} ({dict.beta.badge})
        </p>
      </div>
    </footer>
  );
}
