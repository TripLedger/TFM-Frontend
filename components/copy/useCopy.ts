"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { useAddToast } from "@/store";
import { useCopyNoticeStore } from "./copyNoticeStore";

const COPIED_STATE_MS = 1600;

/**
 * The one way to copy in Tabr:
 *  - writes to the clipboard,
 *  - a light haptic tap (Android; iOS Safari ignores it),
 *  - the floating "… copied" pill,
 *  - `copied` = true briefly so the button's icon can morph to a check.
 */
export function useCopy() {
  const show = useCopyNoticeStore((s) => s.show);
  const addToast = useAddToast();
  const [copied, setCopied] = useState(false);
  const resetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetRef.current) clearTimeout(resetRef.current);
    },
    []
  );

  const copy = useCallback(
    async (text: string, label = "Copied") => {
      const ok = await copyText(text);
      if (!ok) {
        addToast({
          message: "Couldn't copy. Please try again.",
          variant: "error",
          duration: 3000,
        });
        return false;
      }

      try {
        navigator.vibrate?.(10);
      } catch {
        // unsupported
      }
      show(label);
      setCopied(true);
      if (resetRef.current) clearTimeout(resetRef.current);
      resetRef.current = setTimeout(() => setCopied(false), COPIED_STATE_MS);
      return true;
    },
    [show, addToast]
  );

  return { copy, copied };
}
