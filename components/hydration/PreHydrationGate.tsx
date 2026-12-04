"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import {
  computeHydrationProgress,
  type HydrationSource,
} from "./usePreHydration";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface PreHydrationGateProps {
  /** Page data the screen needs (API calls, store fetches). May be empty. */
  sources?: HydrationSource[];
  /** Shape-of-the-page placeholder shown until enough content is ready. */
  skeleton: ReactNode;
  children: ReactNode;
  tone?: "dark" | "light";
  /** Share of (data + on-screen images) needed before revealing. Default 0.7. */
  threshold?: number;
  /** Reveal anyway after this long so a stalled request never traps users. */
  maxWaitMs?: number;
  /** Once shown, keep the skeleton at least this long (no 50ms flicker). */
  minVisibleMs?: number;
  /** Changing this (e.g. a route id) runs the gate again for the new screen. */
  resetKey?: string | number;
}

/**
 * Pre-hydration render.
 *
 * The real page renders immediately but invisibly underneath the skeleton, so
 * its data fetches and images start loading straight away. The skeleton (with
 * a progress bar) stays up until ~70% of what the user will see is ready —
 * page data plus the images in the first screenful — then the finished page
 * is revealed in one go and anything left keeps loading in the background.
 *
 * Warm visits (data cached, images already decoded) pass the check before
 * the first paint, so no skeleton flashes. Settings-type screens with nothing
 * to load should not use this.
 */
export function PreHydrationGate({
  sources = [],
  skeleton,
  children,
  tone = "dark",
  threshold = 0.7,
  maxWaitMs = 10_000,
  minVisibleMs = 450,
  resetKey,
}: PreHydrationGateProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [skeletonShownAt, setSkeletonShownAt] = useState<number | null>(null);
  const keyRef = useRef(resetKey);

  // New screen → gate again.
  if (keyRef.current !== resetKey) {
    keyRef.current = resetKey;
    if (revealed) setRevealed(false);
    if (skeletonShownAt !== null) setSkeletonShownAt(null);
  }

  const dataProgress = computeHydrationProgress(sources);
  const dataWeight = sources.reduce((sum, s) => sum + Math.max(0, s.weight ?? 1), 0);

  const measure = useCallback(() => {
    const root = contentRef.current;
    if (!root) return dataProgress;
    const fold = window.innerHeight;
    let total = 0;
    let ready = 0;
    root.querySelectorAll("img").forEach((img) => {
      const rect = img.getBoundingClientRect();
      // Only what the user will see first; ignore tiny/zero-size images.
      if (rect.top >= fold || rect.bottom <= 0 || rect.width * rect.height < 64) return;
      total += 1;
      if (img.hasAttribute("data-loaded") || (img.complete && img.naturalWidth > 0)) {
        ready += 1;
      }
    });
    if (total === 0) return dataProgress;
    // Images count as much as all the data combined (or alone if no data).
    const imageWeight = dataWeight > 0 ? dataWeight : 1;
    const done = dataProgress * dataWeight + (ready / total) * imageWeight;
    return done / (dataWeight + imageWeight);
  }, [dataProgress, dataWeight]);

  // Hidden page must not take taps/focus.
  useIsoLayoutEffect(() => {
    const el = contentRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = !revealed;
  }, [revealed]);

  // Before first paint: if the page is already ready (warm visit), never show
  // the skeleton at all.
  useIsoLayoutEffect(() => {
    if (revealed) return;
    const p = measure();
    setProgress(p);
    if (p >= threshold && skeletonShownAt === null) {
      setRevealed(true);
    } else if (skeletonShownAt === null) {
      setSkeletonShownAt(performance.now());
    }
  }, [resetKey]);

  // While gated: re-measure as images load / the page changes.
  useEffect(() => {
    if (revealed) return;
    const root = contentRef.current;
    let raf = 0;
    let minTimer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = measure();
        setProgress(p);
        if (p < threshold) return;
        const shownFor =
          skeletonShownAt === null ? Infinity : performance.now() - skeletonShownAt;
        if (shownFor >= minVisibleMs) setRevealed(true);
        else {
          clearTimeout(minTimer);
          minTimer = setTimeout(() => setRevealed(true), minVisibleMs - shownFor);
        }
      });
    };

    check();
    // Image load events don't bubble — listen in the capture phase.
    root?.addEventListener("load", check, true);
    root?.addEventListener("error", check, true);
    const observer = root
      ? new MutationObserver(check)
      : null;
    observer?.observe(root!, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-loaded", "src"],
    });
    const valve = setTimeout(() => setRevealed(true), maxWaitMs);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(minTimer);
      clearTimeout(valve);
      root?.removeEventListener("load", check, true);
      root?.removeEventListener("error", check, true);
      observer?.disconnect();
    };
  }, [revealed, measure, threshold, maxWaitMs, minVisibleMs, skeletonShownAt]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={contentRef}
        className={cn(
          "flex min-h-0 flex-1 flex-col",
          !revealed && "invisible"
        )}
        aria-hidden={!revealed || undefined}
      >
        {children}
      </div>

      {!revealed ? (
        <div
          className="absolute inset-0 z-10 flex flex-col overflow-hidden"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <span className="sr-only">Loading…</span>
          <HydrationProgressBar progress={progress} tone={tone} />
          {skeleton}
        </div>
      ) : null}
    </div>
  );
}

function HydrationProgressBar({
  progress,
  tone,
}: {
  progress: number;
  tone: "dark" | "light";
}) {
  // Never sit at 0 — a little movement right away reads as "working".
  const width = Math.max(0.12, Math.min(progress, 1)) * 100;
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]",
        tone === "dark" ? "bg-[#ffffff0a]" : "bg-[#5921B5]/10"
      )}
      aria-hidden
    >
      <div
        className="h-full bg-[#5921B5] transition-[width] duration-300 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

/** Skeleton wrapper + progress bar, for screens that render a skeleton themselves. */
export function PreHydrationSkeleton({
  progress,
  tone = "dark",
  children,
}: {
  progress: number;
  tone?: "dark" | "light";
  children: ReactNode;
}) {
  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      <HydrationProgressBar progress={progress} tone={tone} />
      {children}
    </div>
  );
}

/** Shimmering placeholder block for skeletons. */
export function SkeletonBlock({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <div
      aria-hidden
      className={cn(
        tone === "dark"
          ? "animate-shimmer border border-[#ffffff0f]"
          : "animate-shimmer-light",
        className
      )}
    />
  );
}

/**
 * Server-rendered pre-hydration screen: the skeleton plus a progress bar that
 * animates with pure CSS, so it moves before any JavaScript has loaded. Use as
 * a Suspense fallback on pages that bail out to client rendering
 * (useSearchParams) — otherwise slow networks see a blank screen.
 */
export function PreHydrationFallback({
  skeleton,
  tone = "dark",
}: {
  skeleton: ReactNode;
  tone?: "dark" | "light";
}) {
  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">Loading…</span>
      <div
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]",
          tone === "dark" ? "bg-[#ffffff0a]" : "bg-[#5921B5]/10"
        )}
        aria-hidden
      >
        <div className="hydration-progress-indeterminate h-full bg-[#5921B5]" />
      </div>
      {skeleton}
    </div>
  );
}
