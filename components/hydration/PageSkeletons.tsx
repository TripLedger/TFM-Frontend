"use client";

import { SkeletonBlock } from "./PreHydrationGate";

/** Hero-cover detail page (trip details, itinerary, location). */
export function HeroDetailSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#FAFAFA]" aria-hidden>
      <SkeletonBlock tone="light" className="h-[320px] w-full rounded-none" />
      <div className="-mt-6 flex flex-1 flex-col rounded-t-[28px] bg-white px-5 pt-6 xs:px-6">
        <SkeletonBlock tone="light" className="h-6 w-48 rounded-full" />
        <SkeletonBlock tone="light" className="mt-3 h-4 w-32 rounded-full" />
        <SkeletonBlock tone="light" className="mt-6 h-24 rounded-[20px]" />
        <div className="mt-6 flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <SkeletonBlock tone="light" className="h-12 w-12 rounded-[14px]" />
              <div className="flex flex-1 flex-col gap-2">
                <SkeletonBlock tone="light" className="h-4 w-40 rounded-full" />
                <SkeletonBlock tone="light" className="h-3 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Search + image-card list page (explore). */
export function CardListSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#FAFAFA] px-5 pt-[calc(max(var(--safe-top),47px)+1rem)] xs:px-6" aria-hidden>
      <SkeletonBlock tone="light" className="h-8 w-40 rounded-full" />
      <SkeletonBlock tone="light" className="mt-5 h-12 rounded-2xl" />
      <div className="mt-6 flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <SkeletonBlock key={i} tone="light" className="h-[200px] rounded-[20px]" />
        ))}
      </div>
    </div>
  );
}
