import type { NextConfig } from "next";
import { EVENT_SLUG_REDIRECTS } from "./src/data/events/redirects";
import { MEDIA_PROXIES } from "./src/lib/media-proxy";
import { REPLACED_GENERATED_SLUGS } from "./src/data/activities/excluded";

const nextConfig: NextConfig = {
  // Les types sont vérifiés par TypeScript 7 (`pnpm typecheck`), en CI avant
  // le build. Le paquet « typescript » reste en 6 pour ESLint, qui n'accepte
  // pas encore la 7 : sans ce réglage, le build revérifierait tout en 6.
  typescript: { ignoreBuildErrors: true },
  // Bonnes pratiques de production.
  poweredByHeader: false,
  reactStrictMode: true,
  // Fixe la racine du projet (plusieurs lockfiles présents sur la machine).
  turbopack: { root: __dirname },
  // Evenements renommes ou retires : redirection permanente, toutes langues.
  async redirects() {
    return Object.entries(EVENT_SLUG_REDIRECTS)
      .map(([slug, target]) => ({
        source: `/:locale(fr|en|zh)/events/${slug}`,
        destination: target ? `/:locale/events/${target}` : "/:locale/events",
        permanent: true,
      }))
      .concat(
        // Activités écartées couvertes par une autre fiche.
        Object.entries(REPLACED_GENERATED_SLUGS).map(([slug, target]) => ({
          source: `/:locale(fr|en|zh)/activites/${slug}`,
          destination: `/:locale/activites/${target}`,
          permanent: true,
        })),
      );
  },
  // Images et cartes relayées par le domaine du site (accès depuis la Chine).
  async rewrites() {
    return MEDIA_PROXIES.filter((p) => p.via !== "route").map(
      ({ path, origin }) => ({
        source: `${path}:path*`,
        destination: `${origin}:path*`,
      }),
    );
  },
  // Cache CDN des ressources relayées : Vercel ne met en cache une réécriture
  // externe que si on le lui demande.
  async headers() {
    const serviceWorker = {
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "no-cache" },
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
      ],
    };
    // Worker MapLibre copié au build ; l'URL porte la version (?v=).
    const mapWorker = {
      source: "/maplibre/:file*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
        { key: "Content-Type", value: "text/javascript; charset=utf-8" },
      ],
    };
    return [
      serviceWorker,
      mapWorker,
      ...MEDIA_PROXIES.filter((p) => p.via !== "route").map(
        ({ path, cdnMaxAge }) => ({
          source: `${path}:path*`,
          headers: [
            { key: "x-vercel-enable-rewrite-caching", value: "1" },
            { key: "CDN-Cache-Control", value: `max-age=${cdnMaxAge}` },
          ],
        }),
      ),
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Sources d'images distantes autorisées (photothèque à venir).
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      // Images P18 du pipeline d'activites (Special:FilePath redirige vers
      // upload.wikimedia.org).
      { protocol: "https", hostname: "commons.wikimedia.org" },
      { protocol: "https", hostname: "cdn.simpleicons.org" },
    ],
  },
};

export default nextConfig;
