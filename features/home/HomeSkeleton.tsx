"use client";

import { SkeletonBlock } from "@/components/hydration";

/** Pre-hydration placeholder shaped like ExistingUserHome. */
export function HomeSkeleton() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white" aria-hidden>
      <div className="flex items-center gap-3 px-5 pb-2 pt-5 safe-top xs:px-6">
        <SkeletonBlock tone="light" className="h-11 w-11 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <SkeletonBlock tone="light" className="h-3 w-20 rounded-full" />
          <SkeletonBlock tone="light" className="h-4 w-32 rounded-full" />
        </div>
        <SkeletonBlock tone="light" className="h-10 w-10 rounded-full" />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-8 pt-4 xs:px-6 sm:pt-5">
        <SkeletonBlock tone="light" className="h-[148px] rounded-[20px]" />
        <SkeletonBlock tone="light" className="mt-8 h-6 w-36 rounded-full" />
        <div className="mt-5 flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} tone="light" className="h-[168px] rounded-[20px]" />
          ))}
        </div>
      </div>
    </div>
  );
}
