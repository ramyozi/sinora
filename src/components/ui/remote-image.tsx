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
