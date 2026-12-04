"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { useCopyNoticeStore } from "./copyNoticeStore";

const VISIBLE_MS = 1600;

/**
 * App-wide "Copied" pill — the small floating confirmation modern apps
 * (iOS, WhatsApp, Telegram) show near the bottom of the screen. One at a time;
 * copying again replaces it instead of stacking toasts.
 */
export function CopyNoticeHost() {
  const notice = useCopyNoticeStore((s) => s.notice);
  const hide = useCopyNoticeStore((s) => s.hide);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => hide(notice.id), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, hide]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[100] flex justify-center"
      style={{ bottom: "calc(max(var(--safe-bottom, 0px), 16px) + 88px)" }}
      role="status"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {notice ? (
          <motion.div
            key={notice.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 520, damping: 34, mass: 0.7 }}
            className="flex items-center gap-2 rounded-full bg-[#15131A]/90 py-2.5 pl-3 pr-4 text-white shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981]">
              <Check className="h-3 w-3 text-white" strokeWidth={3} aria-hidden />
            </span>
            <span className="text-[14px] font-medium leading-5">{notice.label}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
