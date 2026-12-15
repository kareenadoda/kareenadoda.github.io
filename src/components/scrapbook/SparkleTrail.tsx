"use client";

import { useEffect } from "react";
import { spawnSparkle } from "@/lib/sparkles";

/**
 * A little ray of sparkles that trails the mouse. Only on devices with a real
 * pointer, and off for people who've asked for reduced motion.
 */
export function SparkleTrail() {
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduce) return;

    let lastX = 0;
    let lastY = 0;
    const onMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist < 14) return; // one sparkle every ~14px of movement
      lastX = e.clientX;
      lastY = e.clientY;
      spawnSparkle(e.clientX + 6, e.clientY + 10, {
        dx: (Math.random() - 0.5) * 24,
        dy: 14 + Math.random() * 22,
        size: 11 + Math.random() * 7,
        duration: 650 + Math.random() * 350,
        max: 40,
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}
