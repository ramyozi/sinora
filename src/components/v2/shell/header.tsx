import Link from "next/link";
import { Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizedPath } from "@/lib/navigation";
import { HeaderLinks } from "./header-links";
import { Menu } from "./menu";
import { headerItems, tabItems } from "./nav-items";
import { SinoraMark } from "./icons";

export const REPORT_HREF =
  "https://github.com/ramyozi/sinora/issues/new?labels=bug,design&title=B%C3%AAta%202.0%20:%20";

export function V2Header({
  locale,
  dict,
  seasonDisabled,
}: {
  locale: Locale;
  dict: Dictionary;
  seasonDisabled: boolean;
}) {
  const links = headerItems(locale, dict);
  const menuItems = [tabItems(locale, dict)[0], ...links];
  return (
    <header className="s-head print:hidden">
      <Link
        href={localizedPath("/", locale)}
        className="s-brand"
        aria-label="Sinora"
      >
        <SinoraMark />
        Sinora
        <span className="s-betatag">{dict.beta.badge}</span>
      </Link>
      <HeaderLinks items={links} label={dict.beta.nav.main} />
      <div className="ml-auto flex items-center">
        <Link
          href={localizedPath("/destinations", locale)}
          className="s-ib"
          aria-label={dict.beta.search}
        >
          <Search className="size-[22px]" aria-hidden />
        </Link>
        <Menu
          locale={locale}
          items={menuItems}
          labels={dict.beta}
          reportHref={REPORT_HREF}
          season={{ disabled: seasonDisabled, labels: dict.beta.season }}
        />
      </div>
    </header>
  );
}
