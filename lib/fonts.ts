import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

/**
 * Fonts are self-hosted with next/font/local — identical files to the ones
 * next/font/google served, but builds no longer hit fonts.googleapis.com
 * (3 retries at build time timed out in a row on a slow network, failing
 * the whole build). Same font files, same CSS variables, same preloading.
 *
 * preload:false for Playfair/Bricolage: they are used on a subset of screens
 * (dashboard headings, splash wordmark) but preloading them made every route
 * — including onboarding, which uses only Geist + Inter — fetch ~99 kB of
 * unused fonts ahead of the hero image. With preload:false the fonts are
 * still bundled and self-hosted; they download only on routes whose visible
 * text actually uses them (display:"swap" keeps text visible meanwhile).
 */

/** Single Playfair instance for headings/serif accents. */
export const playfair = localFont({
  src: [
    { path: "./fonts/playfair-400-normal-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/playfair-400-italic-latin.woff2", weight: "400", style: "italic" },
    { path: "./fonts/playfair-400-normal-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/playfair-400-italic-latin-ext.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-playfair",
  preload: false,
  display: "swap",
});

/** Splash / brand wordmark — Bricolage Grotesque 700 */
export const bricolage = localFont({
  src: [
    { path: "./fonts/bricolage-700-normal-latin.woff2", weight: "700", style: "normal" },
    { path: "./fonts/bricolage-700-normal-latin-ext.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-bricolage",
  preload: false,
  display: "swap",
});

export { GeistSans };
