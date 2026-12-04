"use client";

import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Copy glyph that smoothly cross-fades/rotates into a check while `copied`,
 * then eases back — instead of an abrupt icon swap.
 */
export function CopyIcon({
  copied,
  className,
  copyClassName,
  checkClassName = "text-[#10B981]",
  strokeWidth = 2,
}: {
  copied: boolean;
  className?: string;
  copyClassName?: string;
  checkClassName?: string;
  strokeWidth?: number;
}) {
  const base =
    "absolute inset-0 h-full w-full transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none";
  return (
    <span className={cn("relative inline-block h-[18px] w-[18px]", className)} aria-hidden>
      <Copy
        strokeWidth={strokeWidth}
        className={cn(
          base,
          copyClassName,
          copied ? "scale-50 -rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
        )}
      />
      <Check
        strokeWidth={strokeWidth + 0.5}
        className={cn(
          base,
          checkClassName,
          copied ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-45 opacity-0"
        )}
      />
    </span>
  );
}
