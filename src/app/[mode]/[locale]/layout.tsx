import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import "../../globals.css";
import "../../v2.css";
import { isLocale, locales, localeMeta } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ThemeScript } from "@/components/layout/theme-script";
import { SITE_URL } from "@/lib/site";
import { OfflineStatus } from "@/features/offline/offline-status";
import { LegacyNotice } from "@/components/layout/legacy-notice";
import { NavProgress } from "@/components/layout/nav-progress";
import { SiteAnalytics } from "@/components/site-analytics";
import { V2Header } from "@/components/v2/shell/header";
import { V2Footer } from "@/components/v2/shell/footer";
import { TabBar } from "@/components/v2/shell/tab-bar";
import { tabItems } from "@/components/v2/shell/nav-items";
import {
  DEFAULT_MODE,
  modeOf,
  modeSegment,
  parseModeSegment,
} from "@/lib/render-mode";
import { seasonByKey } from "@/lib/season-theme";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Police de l'interface 2.0, avec l'axe de largeur pour les titres serrés.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  preload: false,
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0c0a" },
  ],
};

// Seul le mode par défaut, celui des robots et des nouveaux visiteurs, est
// généré au build. Les autres le sont à la première visite puis gardés.
export function generateStaticParams() {
  return locales.map((locale) => ({ mode: modeSegment(DEFAULT_MODE), locale }));
}

// Les données sont dans le dépôt : une page rendue reste valable jusqu'au
// prochain déploiement. Les pages qui dépendent du jour (accueil, villes,
// événements, saisons) fixent leur propre délai.
export const revalidate = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);

  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        locales.map((l) => [localeMeta[l].htmlLang, `/${l}`]),
      ),
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      url: `/${locale}`,
      siteName: "Sinora",
      locale: localeMeta[locale].htmlLang,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[mode]/[locale]">) {
  const { locale, mode: segment } = await params;
  if (!isLocale(locale) || !parseModeSegment(segment)) notFound();
  const dict = await getDictionary(locale);
  // Thème, interface et habillage des fêtes arrivent par le segment [mode],
  // posé par le proxy d'après les cookies : la page reste en cache. Sans choix
  // de thème, ThemeScript applique celui du navigateur avant l'affichage.
  const mode = await modeOf(params);
  const themeClass = mode.theme === "dark" ? "dark" : "";
  const v2 = mode.ui === "v2";
  // La fête vient du segment choisi par le proxy, pas de la date du rendu.
  const season = v2 && mode.season ? seasonByKey(mode.season) : undefined;
  const seasonDisabled = v2 && mode.seasonOff;

  return (
    <html
      lang={localeMeta[locale].htmlLang}
      className={`${themeClass} ${geistSans.variable} ${geistMono.variable} ${archivo.variable}`.trim()}
      data-ui={v2 ? "v2" : undefined}
      data-season={season?.key}
      style={
        season
          ? ({
              "--s-season-bg": season.background,
              "--s-season-accent": season.accent,
            } as React.CSSProperties)
          : undefined
      }
      suppressHydrationWarning
    >
      <body
        className={["flex min-h-dvh flex-col font-sans", v2 && "s-tabpad"]
          .filter(Boolean)
          .join(" ")}
      >
        <ThemeScript />
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <OfflineStatus dict={dict} />
        {v2 ? (
          <V2Header
            locale={locale}
            dict={dict}
            seasonDisabled={seasonDisabled}
          />
        ) : (
          <Header locale={locale} dict={dict} />
        )}
        {!v2 ? <LegacyNotice labels={dict.beta.legacy} /> : null}
        <main className="flex-1">{children}</main>
        {v2 ? (
          <>
            <V2Footer locale={locale} dict={dict} />
            <TabBar items={tabItems(locale, dict)} label={dict.beta.nav.main} />
          </>
        ) : (
          <Footer locale={locale} dict={dict} />
        )}
        {/* Mesure d'audience : production uniquement, jamais en preview,
            en développement ni pendant les tests. SINORA_ANALYTICS=1 se pose
            dans Vercel une fois Web Analytics activé sur le projet : sans
            lui, le script de mesure répondrait 404. */}
        {process.env.VERCEL_ENV === "production" &&
        process.env.SINORA_ANALYTICS === "1" ? (
          <SiteAnalytics />
        ) : null}
      </body>
    </html>
  );
}
