import type { NextConfig } from "next";
import { EVENT_SLUG_REDIRECTS } from "./src/data/events/redirects";

const nextConfig: NextConfig = {
  // Bonnes pratiques de production.
  poweredByHeader: false,
  reactStrictMode: true,
  // Fixe la racine du projet (plusieurs lockfiles présents sur la machine).
  turbopack: { root: __dirname },
  // Evenements renommes ou retires : redirection permanente, toutes langues.
  async redirects() {
    return Object.entries(EVENT_SLUG_REDIRECTS).map(([slug, target]) => ({
      source: `/:locale(fr|en|zh)/events/${slug}`,
      destination: target ? `/:locale/events/${target}` : "/:locale/events",
      permanent: true,
    }));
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
