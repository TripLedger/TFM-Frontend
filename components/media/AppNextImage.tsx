"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { isImageReady, revealImage } from "./imageReady";

function srcKeyOf(src: ImageProps["src"]): string | undefined {
  if (typeof src === "string") return src;
  if (src && typeof src === "object" && "src" in src) return src.src;
  if (src && typeof src === "object" && "default" in src) return src.default.src;
  return undefined;
}

/**
 * next/image with the same "appear whole" behaviour as AppImage. Keeps
 * next/image's resizing and AVIF/WebP delivery.
 */
export function AppNextImage({ onLoad, ...props }: ImageProps) {
  const [readyAtMount] = useState(() => isImageReady(srcKeyOf(props.src)));
  return (
    <Image
      {...props}
      data-app-img=""
      data-loaded={readyAtMount ? "" : undefined}
      suppressHydrationWarning
      onLoad={(event) => {
        revealImage(event.currentTarget);
        onLoad?.(event);
      }}
    />
  );
}
