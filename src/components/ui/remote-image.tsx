"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { throughSite } from "@/lib/media-proxy";
import { wikimediaOriginal } from "@/lib/wikimedia";

/**
 * Image distante (Wikimedia) servie par le domaine du site. Si la vignette ne
 * charge pas (image plus petite que la largeur demandée), on essaie une fois
 * le fichier original ; si rien ne charge, l'image s'efface et laisse
 * apparaître le fond du conteneur au lieu du texte alternatif superposé.
 */
export function RemoteImage({ alt, onError, src, ...props }: ImageProps) {
  const initial = typeof src === "string" ? src : null;
  const [current, setCurrent] = useState(initial);
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      {...props}
      src={current === null ? src : throughSite(current)}
      alt={alt}
      unoptimized
      onError={(e) => {
        const original = current ? wikimediaOriginal(current) : null;
        if (original && original !== current) {
          setCurrent(original);
          return;
        }
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}

/**
 * Grande image Wikimedia (bannière) : vignette 960 px, 1280 px et version
 * large, le navigateur choisit selon l'écran. Évite de charger 1920 px sur
 * un téléphone. Seules des URL déjà valides sont proposées : la 1280 n'est
 * déduite que si la version large est une vignette 1920.
 */
export function ResponsiveRemoteImage({
  url,
  largeUrl,
  alt,
  className,
  priority = false,
  fill = true,
}: {
  url: string;
  largeUrl?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Faux : l'image garde sa taille naturelle au lieu de couvrir son parent. */
  fill?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const sources: [string, number][] = [[url, 960]];
  if (largeUrl && largeUrl !== url) {
    if (largeUrl.includes("/1920px-")) {
      sources.push([largeUrl.replace("/1920px-", "/1280px-"), 1280]);
    }
    sources.push([largeUrl, 1920]);
  }
  const srcSet = sources
    .map(([src, w]) => `${throughSite(src)} ${w}w`)
    .join(", ");
  return (
    // srcset Wikimedia fait main : next/image non optimisé ne crée pas de variantes.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={throughSite(url)}
      srcSet={srcSet}
      sizes="100vw"
      alt={alt}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={`${fill ? "absolute inset-0 h-full w-full" : ""} ${className ?? ""}`}
      onError={() => setFailed(true)}
    />
  );
}
