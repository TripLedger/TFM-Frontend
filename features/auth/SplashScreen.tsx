"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SPLASH_MARK_SIZE, SplashMark } from "./SplashMark";
import "./SplashScreen.css";

/**
 * Tabr splash — matches the designer's preview (preview.mp4, 2.03s):
 *   0.00s  solid ring
 *   0.10s  crescents begin to slip apart
 *   0.23s  open swirl — pieces drift outward, turning clockwise
 *   0.43s  pinwheel — pieces tighten and point their tips outward
 *   0.63s  swirl reopens as the pieces keep rotating
 *   0.80s  pieces close into a thin ring
 *   1.00s  settle back into the solid mark, then hold
 * The "Tabr" wordmark rises in under the settled mark, then we hand off.
 */

const BACKGROUND = "#221C2B";
const CENTER = SPLASH_MARK_SIZE / 2;

/** Mark choreography length and when it starts (seconds). */
const MARK_DELAY = 0.15;
const MARK_DURATION = 1.0;
const WORDMARK_DELAY = 1.0;
const WORDMARK_DURATION = 0.5;
/** When to hand off to the next screen (exit fade runs after this). */
const TOTAL = 2.3;
const REDUCED_TOTAL = 1.2;
const EXIT = 0.3;

const EASE = "cubic-bezier(0.45, 0, 0.25, 1)";

/**
 * Pose per keyframe, timed from the preview frames.
 *   swirl  – whole-mark rotation of each piece around the ring centre (deg)
 *   out    – how far a piece slides away from the centre (SVG units)
 *   turn   – each piece's own rotation about its centroid (deg)
 *   scale  – piece scale
 */
const POSES = [
  { at: 0.0, swirl: 0, out: 0, turn: 0, scale: 1 },
  { at: 0.1, swirl: 25, out: 1.5, turn: 12, scale: 1 },
  { at: 0.23, swirl: 80, out: 7, turn: 38, scale: 1 },
  { at: 0.43, swirl: 170, out: 8, turn: 108, scale: 0.98 },
  { at: 0.63, swirl: 265, out: 7, turn: 48, scale: 0.98 },
  { at: 0.8, swirl: 335, out: 4, turn: -16, scale: 0.96 },
  { at: 0.88, swirl: 350, out: 2.5, turn: -10, scale: 0.98 },
  { at: 1.0, swirl: 360, out: 0, turn: 0, scale: 1 },
] as const;

function pieceTransform(
  pose: (typeof POSES)[number],
  dir: { x: number; y: number },
  c: { x: number; y: number }
) {
  // Same function list in every keyframe so the browser interpolates each
  // value numerically (0° → 360° is a real spin, not a no-op).
  return [
    `translate(${CENTER}px, ${CENTER}px)`,
    `rotate(${pose.swirl}deg)`,
    `translate(${dir.x * pose.out}px, ${dir.y * pose.out}px)`,
    `translate(${-CENTER}px, ${-CENTER}px)`,
    `translate(${c.x}px, ${c.y}px)`,
    `rotate(${pose.turn}deg)`,
    `scale(${pose.scale})`,
    `translate(${-c.x}px, ${-c.y}px)`,
  ].join(" ");
}

interface SplashScreenProps {
  onComplete?: () => void;
  replayKey?: number;
}

export function SplashScreen({ onComplete, replayKey = 0 }: SplashScreenProps) {
  const markRef = useRef<SVGSVGElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [devReplay, setDevReplay] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Lock scrolling and paint the browser chrome to match while visible.
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const prev = {
      rootOverflow: root.style.overflow,
      bodyOverflow: body.style.overflow,
    };
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const created = !meta;
    const prevTheme = meta?.content;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = BACKGROUND;

    return () => {
      root.style.overflow = prev.rootOverflow;
      body.style.overflow = prev.bodyOverflow;
      if (created) meta?.remove();
      else if (meta && prevTheme) meta.content = prevTheme;
    };
  }, []);

  useEffect(() => {
    const svg = markRef.current;
    const wordmark = wordmarkRef.current;
    if (!svg || !wordmark) return;

    const animations: Animation[] = [];
    const finish = window.setTimeout(
      () => onCompleteRef.current?.(),
      (reduceMotion ? REDUCED_TOTAL : TOTAL) * 1000
    );

    if (reduceMotion) {
      animations.push(
        wordmark.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 400,
          easing: "ease-out",
          fill: "both",
        })
      );
    } else {
      const pieces = svg.querySelectorAll<SVGPathElement>("[data-piece]");
      pieces.forEach((piece) => {
        const box = piece.getBBox();
        const c = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        const dx = c.x - CENTER;
        const dy = c.y - CENTER;
        const len = Math.hypot(dx, dy) || 1;
        const dir = { x: dx / len, y: dy / len };

        animations.push(
          piece.animate(
            POSES.map((pose, i) => ({
              offset: pose.at,
              transform: pieceTransform(pose, dir, c),
              easing: i === POSES.length - 2 ? "cubic-bezier(0.2, 0.8, 0.2, 1)" : EASE,
            })),
            {
              duration: MARK_DURATION * 1000,
              delay: MARK_DELAY * 1000,
              fill: "both",
            }
          )
        );
      });

      animations.push(
        wordmark.animate(
          [
            { opacity: 0, transform: "translateY(14px)", filter: "blur(6px)" },
            { opacity: 1, transform: "translateY(0)", filter: "blur(0)" },
          ],
          {
            duration: WORDMARK_DURATION * 1000,
            delay: WORDMARK_DELAY * 1000,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "both",
          }
        )
      );
    }

    return () => {
      window.clearTimeout(finish);
      animations.forEach((a) => a.cancel());
    };
  }, [reduceMotion, replayKey, devReplay]);

  return (
    <motion.main
      className="tabr-splash"
      style={{ background: BACKGROUND }}
      aria-label="Tabr"
      aria-busy="true"
      initial={false}
      exit={{ opacity: 0 }}
      transition={{ duration: EXIT, ease: "easeOut" }}
    >
      <div className="tabr-splash__content">
        <SplashMark ref={markRef} className="tabr-splash__mark" />
        <h1 ref={wordmarkRef} className="tabr-splash__wordmark">
          Tabr
        </h1>
      </div>

      {process.env.NODE_ENV !== "production" ? (
        <button
          type="button"
          className="tabr-splash__replay"
          onClick={() => setDevReplay((n) => n + 1)}
        >
          Replay
        </button>
      ) : null}
    </motion.main>
  );
}
