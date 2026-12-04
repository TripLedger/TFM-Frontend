"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pre-hydration render — for API-heavy screens only.
 *
 * A screen lists the data it needs as weighted sources. While less than
 * `threshold` (default 70%) of that weight has arrived, the screen shows its
 * skeleton so users on slow networks (3G, poor coverage) see progress instead
 * of a blank page. Once the threshold is met the real page is revealed and the
 * remaining fetches finish in the background.
 *
 * Screens with little or no fetching (settings, profile forms…) must NOT use
 * this — they should render immediately.
 */

export interface HydrationSource {
  /** True once this piece of data has arrived (or failed — don't block on errors). */
  ready: boolean;
  /** Relative cost of this data. Default 1. A trip list might be 2, a badge count 1. */
  weight?: number;
}

export interface PreHydrationOptions {
  /** Fraction of weighted data needed before revealing the page. Default 0.7. */
  threshold?: number;
  /**
   * Safety valve: reveal the page after this long even if the threshold
   * isn't reached, so a stalled request never traps users on a skeleton.
   * Default 10s.
   */
  maxWaitMs?: number;
  /** Changing this (e.g. a route id) resets the gate for the new screen. */
  resetKey?: string | number;
}

export interface PreHydrationState {
  /** True once the page should be shown. Latches — never flips back to skeleton. */
  hydrated: boolean;
  /** 0–1 share of weighted data that has arrived. */
  progress: number;
}

export function computeHydrationProgress(sources: HydrationSource[]): number {
  let total = 0;
  let done = 0;
  for (const source of sources) {
    const weight = Math.max(0, source.weight ?? 1);
    total += weight;
    if (source.ready) done += weight;
  }
  return total === 0 ? 1 : done / total;
}

export function usePreHydration(
  sources: HydrationSource[],
  { threshold = 0.7, maxWaitMs = 10_000, resetKey }: PreHydrationOptions = {}
): PreHydrationState {
  const progress = computeHydrationProgress(sources);
  const reached = progress >= threshold;

  // Data already cached on first render → no skeleton flash at all.
  const [latched, setLatched] = useState(reached);
  const [timedOut, setTimedOut] = useState(false);
  const keyRef = useRef(resetKey);

  // New screen (e.g. different tripId) → start the gate over.
  if (keyRef.current !== resetKey) {
    keyRef.current = resetKey;
    if (latched !== reached) setLatched(reached);
    if (timedOut) setTimedOut(false);
  }

  useEffect(() => {
    if (reached && !latched) setLatched(true);
  }, [reached, latched]);

  useEffect(() => {
    if (latched || timedOut) return;
    const id = setTimeout(() => setTimedOut(true), maxWaitMs);
    return () => clearTimeout(id);
  }, [latched, timedOut, maxWaitMs, resetKey]);

  return { hydrated: latched || reached || timedOut, progress };
}
