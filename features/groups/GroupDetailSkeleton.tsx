"use client";

import { SkeletonBlock } from "@/components/hydration";

/** Pre-hydration placeholder shaped like GroupDetailScreen (hero + sheet + member rows). */
export function GroupDetailSkeleton() {
  return (
    <div
      className="flex min-h-dvh flex-1 flex-col bg-[var(--new-bg,#FAFAFA)]"
      aria-hidden
    >
      <SkeletonBlock tone="light" className="h-[300px] w-full rounded-none" />
      <div className="-mt-6 flex flex-1 flex-col rounded-t-[28px] bg-white px-5 pt-6 xs:px-6">
        <SkeletonBlock tone="light" className="h-6 w-44 rounded-full" />
        <SkeletonBlock tone="light" className="mt-3 h-4 w-28 rounded-full" />
        <div className="mt-6 flex gap-3">
          <SkeletonBlock tone="light" className="h-10 flex-1 rounded-full" />
          <SkeletonBlock tone="light" className="h-10 flex-1 rounded-full" />
        </div>
        <div className="mt-6 flex flex-col gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <SkeletonBlock tone="light" className="h-11 w-11 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <SkeletonBlock tone="light" className="h-4 w-32 rounded-full" />
                <SkeletonBlock tone="light" className="h-3 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
