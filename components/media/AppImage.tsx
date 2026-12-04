"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ImgHTMLAttributes,
} from "react";
import { isImageReady, revealImage } from "./imageReady";

export type AppImageProps = ImgHTMLAttributes<HTMLImageElement>;

/**
 * Drop-in replacement for <img> across Tabr.
 *
 * A plain <img> paints as bytes arrive, so on slow networks pictures draw
 * from top to bottom. AppImage stays invisible until the image is completely
 * downloaded and decoded, then shows the whole picture at once with a short
 * fade. Images already seen in this session render instantly.
 */
export const AppImage = forwardRef<HTMLImageElement, AppImageProps>(
  function AppImage({ src, decoding, ...rest }, forwardedRef) {
    const srcKey = typeof src === "string" ? src : undefined;
    // Constant per mount — React must never toggle data-loaded itself, or it
    // would fight the reveal script.
    const [readyAtMount] = useState(() => isImageReady(srcKey));
    const localRef = useRef<HTMLImageElement | null>(null);
    const lastSrc = useRef(srcKey);

    const setRefs = useCallback(
      (node: HTMLImageElement | null) => {
        localRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    useEffect(() => {
      const img = localRef.current;
      if (!img) return;
      // src swapped on the same element → hide until the new one is decoded.
      if (lastSrc.current !== srcKey) {
        lastSrc.current = srcKey;
        if (!isImageReady(srcKey)) img.removeAttribute("data-loaded");
      }
      // Finished before listeners existed (cache, hydration race).
      if (img.complete && img.naturalWidth > 0) revealImage(img);
    }, [srcKey]);

    return (
      // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
      <img
        ref={setRefs}
        src={src}
        decoding={decoding ?? "async"}
        data-app-img=""
        data-loaded={readyAtMount ? "" : undefined}
        suppressHydrationWarning
        {...rest}
      />
    );
  }
);
