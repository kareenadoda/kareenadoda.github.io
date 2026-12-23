"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue } from "framer-motion";

const float = (delay: number, y = 6) => ({
  y: [0, -y, 0],
  transition: { duration: 4.5 + delay, repeat: Infinity, ease: "easeInOut" as const, delay },
});

const decorations = [
  { emoji: "🌻", className: "left-[6%] top-[14%] text-3xl sm:text-4xl", delay: 0 },
  { emoji: "💗", className: "right-[8%] top-[20%] text-2xl sm:text-3xl", delay: 0.6 },
  { emoji: "💫", className: "left-[10%] bottom-[22%] text-2xl sm:text-3xl", delay: 1.2 },
] as const;

/**
 * The sunflower lives on the home screen only: a layer over the first screen,
 * above the cloud, photos and pills, so it never hides behind anything while
 * someone chases it. It scrolls away with the home screen and can't run down
 * into the sections. The intro, the game and the story cards still cover it.
 */
export function HomeSunflower() {
  const sunflower = decorations[0];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[70] h-svh overflow-hidden" aria-hidden>
      <RunawayEmoji emoji={sunflower.emoji} className={sunflower.className} delay={sunflower.delay} />
    </div>
  );
}

export function FloatingEmojis() {
  return (
    <>
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {decorations.slice(1).map(({ emoji, className, delay }) =>
        (
          <motion.span
            key={emoji}
            className={`absolute select-none ${className}`}
            animate={float(delay, 8)}
          >
            {emoji}
          </motion.span>
        ),
      )}
    </div>
    </>
  );
}

/** How close the cursor gets before it runs, and how far before it heads home. */
const FLEE_RADIUS = 150;
const HOME_RADIUS = 420;
const EDGE = 28; // keep this far inside the screen

/**
 * A floating emoji you can't catch: when the cursor comes near it darts away,
 * partly sideways so it circles off rather than just backing up, and slides
 * along the screen edge instead of getting cornered. No set path. Once the
 * cursor is well away it drifts back to its usual spot.
 */
function RunawayEmoji({ emoji, className, delay }: { emoji: string; className: string; delay: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let mouse: { x: number; y: number } | null = null;
    let vx = 0;
    let vy = 0;
    let side = 0; // which way it circles while being chased (+1 / -1)
    let frame = 0;
    const onMove = (e: PointerEvent) => (mouse = { x: e.clientX, y: e.clientY });
    const onLeave = () => (mouse = null);

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const el = ref.current;
      if (!el) return;
      // While the page is lifted and turning, its edges aren't where they seem
      // and the sunflower would fling itself about: hold still until it's back.
      if (document.documentElement.dataset.game !== undefined) {
        vx = vy = side = 0;
        return;
      }
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      // Its area is the whole home screen layer, even when partly scrolled away.
      const box = el.parentElement!.getBoundingClientRect();
      const { left: minX, right: maxX, top: minY, bottom: maxY } = box;
      if (maxY <= 0) {
        // Scrolled down to the sections: wait at its usual spot, unseen.
        vx = vy = side = 0;
        x.set(0);
        y.set(0);
        return;
      }
      let ox = x.get();
      let oy = y.get();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const d = mouse ? Math.hypot(cx - mouse.x, cy - mouse.y) : Infinity;

      const fleeing = d < FLEE_RADIUS;
      if (mouse && fleeing) {
        const ux = (cx - mouse.x) / (d || 1);
        const uy = (cy - mouse.y) / (d || 1);
        if (!side) {
          // Circle off towards whichever side has more room.
          const room = (sx: number, sy: number) =>
            Math.min(cx + sx * 80 - minX, maxX - cx - sx * 80, cy + sy * 80 - minY, maxY - cy - sy * 80);
          side = room(-uy, ux) >= room(uy, -ux) ? 1 : -1;
        }
        const push = (1 - d / FLEE_RADIUS) * 2.6;
        vx += (ux - uy * side * 0.7) * push;
        vy += (uy + ux * side * 0.7) * push;
      } else {
        side = 0;
        if (d > HOME_RADIUS) {
          // Far enough away: drift back home.
          vx += -ox * 0.012;
          vy += -oy * 0.012;
        }
      }

      vx *= 0.86;
      vy *= 0.86;
      ox += vx;
      oy += vy;

      // Stay on screen: slide along an edge rather than stopping dead. Only
      // moving outwards counts, so it can always get back in, and only a chase
      // gives it the sideways kick, so it never bounces around by itself.
      const nx = cx + vx;
      const ny = cy + vy;
      const half = r.width / 2;
      if ((vx < 0 && nx < minX + EDGE + half) || (vx > 0 && nx > maxX - EDGE - half)) {
        ox -= vx;
        if (fleeing) vy += Math.sign(vy || (mouse ? cy - mouse.y : 1)) * 1.5;
        vx *= -0.3;
      }
      if ((vy < 0 && ny < minY + EDGE + half) || (vy > 0 && ny > maxY - EDGE - half)) {
        oy -= vy;
        if (fleeing) vx += Math.sign(vx || (mouse ? cx - mouse.x : 1)) * 1.5;
        vy *= -0.3;
      }
      if (Math.abs(ox) < 0.05 && Math.abs(vx) < 0.05) ox = 0;
      if (Math.abs(oy) < 0.05 && Math.abs(vy) < 0.05) oy = 0;
      x.set(ox);
      y.set(oy);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y]);

  return (
    <motion.span ref={ref} className={`absolute select-none ${className}`} style={{ x, y }}>
      <motion.span className="inline-block" animate={float(delay, 8)}>
        {/* A gentle 10% grow-and-shrink, so it catches the eye. */}
        <motion.span
          className="inline-block"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {emoji}
        </motion.span>
      </motion.span>
    </motion.span>
  );
}
