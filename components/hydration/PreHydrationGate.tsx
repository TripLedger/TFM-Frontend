"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  usePreHydration,
  type HydrationSource,
  type PreHydrationOptions,
} from "./usePreHydration";

interface PreHydrationGateProps extends PreHydrationOptions {
  sources: HydrationSource[];
  /** Shape-of-the-page placeholder shown until enough data has arrived. */
  skeleton: ReactNode;
  children: ReactNode;
  /** "dark" for #0A0A0F screens, "light" for the new light home screens. */
  tone?: "dark" | "light";
}

/**
 * Shows `skeleton` (with a slim progress bar) until ~70% of the page's data
 * has loaded, then renders `children`. See usePreHydration for the rules.
 */
export function PreHydrationGate({
  sources,
  skeleton,
  children,
  tone = "dark",
  ...options
}: PreHydrationGateProps) {
  const { hydrated, progress } = usePreHydration(sources, options);

  if (hydrated) return <>{children}</>;
  return <PreHydrationSkeleton progress={progress} tone={tone}>{skeleton}</PreHydrationSkeleton>;
}

/** Skeleton wrapper + progress bar, for screens that call usePreHydration directly. */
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
