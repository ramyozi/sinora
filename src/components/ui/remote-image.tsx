"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * Image distante (Wikimedia) : si elle ne charge pas, elle s'efface et laisse
 * apparaitre le fond du conteneur au lieu du texte alternatif superpose.
 */
export function RemoteImage({ alt, onError, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      {...props}
      alt={alt}
      unoptimized
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}
