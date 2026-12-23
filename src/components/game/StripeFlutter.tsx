"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Stripe Flutter: a little tap-to-fly game where the site's own blue stripes
 * become the pipes. The canvas starts out looking exactly like the page
 * background, zooms in until each blue stripe is pipe-sized, then opens a gap
 * in every stripe for the sparrow to fly through.
 */

// Same colours and widths as .striped-bg in globals.css, so the hand-off is seamless.
const BLUE = "#b8d4ea";
const BLUE_DEEP = "#a8c8e2";
const CREAM = "#f7f2e8";
const CREAM_WARM = "#efe9dc";
const PERIOD = 96; // one blue + one cream stripe, in page px
const STRIPE = 48;

const ZOOM = 1.99; // how far we zoom into the stripes
/** Pipes slim down to this share of their stripe as the gaps open. */
const PIPE_SLIM = 0.8;
const ZOOM_TIME = 1.15; // s
const OPEN_TIME = 0.8; // s, gaps opening in the stripes
const GRAVITY = 1500; // px/s²
const FLAP = -440; // px/s
const MAX_FALL = 720;
const BIRD_R = 20;
const BIRD_SCALE = 1.35; // the sparrow is drawn at 1.35× its base size
const BEST_KEY = "stripe-flutter-best";

type Mode = "waiting" | "intro" | "ready" | "playing" | "over";
type Gap = { c: number; h: number };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutBack = (t: number) => {
  const c = 1.4;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

type StripeFlutterProps = {
  /** True once the cube has turned and the game face is facing the visitor. */
  active: boolean;
  onExit: () => void;
};

export function StripeFlutter({ active, onExit }: StripeFlutterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("waiting");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const game = useRef({
    mode: "waiting" as Mode,
    t: 0, // time in the current mode, s
    zoom: 1,
    open: 0, // 0 → 1 as the gaps open
    offset: 0, // how far the world has scrolled, screen px
    birdY: 0,
    vy: 0,
    wing: 0,
    score: 0,
    lastScored: -Infinity,
    gaps: new Map<number, Gap>(),
    lastGapIndex: -Infinity,
    lastGapC: 0,
    W: 0,
    H: 0,
  });

  const setGameMode = (m: Mode) => {
    game.current.mode = m;
    game.current.t = 0;
    setMode(m);
  };

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY) ?? 0));
  }, []);

  // Start the zoom once the cube has landed.
  useEffect(() => {
    if (active && game.current.mode === "waiting") setGameMode("intro");
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const g = game.current;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.W = window.innerWidth;
      g.H = window.innerHeight;
      canvas.width = g.W * dpr;
      canvas.height = g.H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (g.mode === "waiting" || g.mode === "intro" || g.mode === "ready") g.birdY = g.H / 2;
    };
    resize();
    window.addEventListener("resize", resize);

    const cx = () => g.W / 2;
    const birdX = () => Math.round(g.W * 0.3);
    const gapSize = () => Math.max(170, Math.min(235, g.H * 0.27));
    /** Screen x of a world (page px) position. */
    const sx = (wx: number) => cx() + (wx - cx()) * g.zoom - g.offset;
    /** Screen x and width of stripe i's pipe, which slims as the gaps open. */
    const pipeSpan = (i: number): [number, number] => {
      const left = sx(i * PERIOD);
      const full = sx(i * PERIOD + STRIPE) - left;
      const w = full * (1 - (1 - PIPE_SLIM) * Math.min(1, Math.max(0, g.open)));
      return [left + (full - w) / 2, w];
    };
    /** Stripe index sitting under the bird when the game starts. */
    const birdStripe = () => Math.floor(((birdX() - cx()) / ZOOM + cx()) / PERIOD);

    /** Gaps follow a gentle random walk so every run is fair. */
    const gapFor = (i: number): Gap => {
      const cached = g.gaps.get(i);
      if (cached) return cached;
      const safe = birdStripe() + 2;
      const h = gapSize();
      for (let k = Math.max(g.lastGapIndex + 1, i - 200); k <= i; k++) {
        let gap: Gap;
        if (k <= safe) {
          gap = { c: g.H / 2, h: h * 1.45 }; // easy start around the bird
        } else {
          // Mix of roomy and snug gaps, never tighter than ~4.5 sparrows.
          const size = Math.max(BIRD_R * 9, h * (0.78 + Math.random() * 0.55));
          const edge = size / 2 + 50;
          // Snug gaps don't jump as far, so they're still reachable.
          const reach = Math.min(120, g.H * 0.16) * Math.min(1, size / h);
          const step = (Math.random() * 2 - 1) * reach;
          const c = Math.min(g.H - edge, Math.max(edge, g.lastGapC + step));
          gap = { c, h: size };
        }
        g.gaps.set(k, gap);
        g.lastGapIndex = k;
        g.lastGapC = gap.c;
      }
      return g.gaps.get(i)!;
    };

    const resetWorld = () => {
      g.offset = 0;
      g.gaps.clear();
      g.lastGapIndex = -Infinity;
      g.lastGapC = g.H / 2;
      g.birdY = g.H / 2;
      g.vy = 0;
      g.score = 0;
      // Every pipe ahead of the bird counts, so clearing the first one makes 1.
      // (Only a pipe it already starts more than halfway through is left out.)
      const birdAt = (birdX() - cx()) / ZOOM + cx();
      g.lastScored = Math.floor((birdAt - STRIPE / 2) / PERIOD);
      setScore(0);
    };
    resetWorld();
    (g as typeof g & { reset?: () => void }).reset = resetWorld;

    const drawStripes = () => {
      // Visible stripe range
      const first = Math.floor(((0 + g.offset - cx()) / g.zoom + cx()) / PERIOD) - 1;
      const last = Math.ceil(((g.W + g.offset - cx()) / g.zoom + cx()) / PERIOD) + 1;
      ctx.fillStyle = CREAM;
      ctx.fillRect(0, 0, g.W, g.H);

      for (let i = first; i <= last; i++) {
        const creamL = sx(i * PERIOD + STRIPE);
        const creamR = sx((i + 1) * PERIOD);
        const cg = ctx.createLinearGradient(creamL, 0, creamR, 0);
        cg.addColorStop(0, CREAM);
        cg.addColorStop(0.5, CREAM_WARM);
        cg.addColorStop(1, CREAM);
        ctx.fillStyle = cg;
        ctx.fillRect(creamL, 0, creamR - creamL + 0.5, g.H);

        const [x, w] = pipeSpan(i);
        drawPipe(i, x, w);
      }
    };

    const drawPipe = (i: number, x: number, w: number) => {
      const bg = ctx.createLinearGradient(x, 0, x + w, 0);
      bg.addColorStop(0, BLUE);
      bg.addColorStop(0.5, BLUE_DEEP);
      bg.addColorStop(1, BLUE);
      ctx.fillStyle = bg;

      if (g.open <= 0) {
        ctx.fillRect(x, 0, w + 0.5, g.H);
        return;
      }
      const gap = gapFor(i);
      const h = gap.h * g.open;
      const top = gap.c - h / 2;
      const bottom = gap.c + h / 2;
      ctx.fillRect(x, 0, w + 0.5, top);
      ctx.fillRect(x, bottom, w + 0.5, g.H - bottom);

      // Scrapbook touches: a stitched line down each pipe and soft caps at the gap.
      const lipA = Math.min(1, g.open * 1.5);
      ctx.save();
      ctx.globalAlpha = 0.55 * lipA;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(x + w / 2, 0);
      ctx.lineTo(x + w / 2, top - 22);
      ctx.moveTo(x + w / 2, bottom + 22);
      ctx.lineTo(x + w / 2, g.H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = lipA;
      ctx.fillStyle = BLUE_DEEP;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      for (const y of [top - 20, bottom]) {
        ctx.beginPath();
        ctx.roundRect(x - 6, y, w + 12, 20, 8);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    /** An original little brown sparrow. */
    const drawBird = (x: number, y: number, scale: number) => {
      if (scale <= 0) return;
      const angle = Math.max(-0.5, Math.min(1.2, g.vy / 600));
      const flap = Math.sin(g.wing) * 0.6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(g.mode === "ready" ? 0 : angle);
      ctx.scale(scale * BIRD_SCALE, scale * BIRD_SCALE);
      // tail
      ctx.fillStyle = "#6b4226";
      ctx.beginPath();
      ctx.moveTo(-13, -2);
      ctx.lineTo(-25, -8);
      ctx.lineTo(-23, 4);
      ctx.closePath();
      ctx.fill();
      // body
      ctx.fillStyle = "#8b5a33";
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // belly
      ctx.fillStyle = "#d9b48a";
      ctx.beginPath();
      ctx.ellipse(3, 5, 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // wing
      ctx.save();
      ctx.translate(-3, -1);
      ctx.rotate(flap);
      ctx.fillStyle = "#6b4226";
      ctx.beginPath();
      ctx.ellipse(-3, -2, 10, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // cheek
      ctx.fillStyle = "rgba(244, 143, 177, 0.6)";
      ctx.beginPath();
      ctx.arc(9, 3, 3, 0, Math.PI * 2);
      ctx.fill();
      // eye
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(8, -5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2b1d12";
      ctx.beginPath();
      ctx.arc(9, -5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // beak
      ctx.fillStyle = "#f2a93b";
      ctx.beginPath();
      ctx.moveTo(15, -3);
      ctx.lineTo(23, 0);
      ctx.lineTo(15, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const hits = (): boolean => {
      const bx = birdX();
      if (g.birdY + BIRD_R >= g.H) return true;
      const i0 = Math.floor(((bx - BIRD_R + g.offset - cx()) / g.zoom + cx()) / PERIOD) - 1;
      const i1 = i0 + 3;
      for (let i = i0; i <= i1; i++) {
        const [px, pw] = pipeSpan(i);
        const x = px - 4;
        const w = pw + 8;
        if (bx + BIRD_R < x || bx - BIRD_R > x + w) continue;
        const gap = gapFor(i);
        const top = gap.c - gap.h / 2;
        const bottom = gap.c + gap.h / 2;
        const nearestX = Math.max(x, Math.min(bx, x + w));
        for (const [y0, y1] of [
          [0, top],
          [bottom, g.H],
        ]) {
          const nearestY = Math.max(y0, Math.min(g.birdY, y1));
          if ((bx - nearestX) ** 2 + (g.birdY - nearestY) ** 2 < BIRD_R * BIRD_R * 0.8) return true;
        }
      }
      return false;
    };

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      g.t += dt;

      if (g.mode === "intro") {
        const z = Math.min(1, g.t / ZOOM_TIME);
        g.zoom = 1 + (ZOOM - 1) * easeInOut(z);
        const o = Math.max(0, Math.min(1, (g.t - ZOOM_TIME) / OPEN_TIME));
        g.open = easeOutBack(o);
        if (o >= 1) {
          g.open = 1;
          setGameMode("ready");
        }
        g.wing += dt * 10;
      } else if (g.mode === "ready") {
        g.birdY = g.H / 2 + Math.sin(g.t * 3) * 8;
        g.wing += dt * 10;
      } else if (g.mode === "playing") {
        const speed = 150 + Math.min(g.score * 4, 90);
        g.offset += speed * dt;
        g.vy = Math.min(MAX_FALL, g.vy + GRAVITY * dt);
        g.birdY += g.vy * dt;
        if (g.birdY < BIRD_R) {
          g.birdY = BIRD_R;
          g.vy = 0;
        }
        g.wing += dt * (g.vy < 0 ? 26 : 8);

        // Score each pipe once the bird has cleared it.
        const cleared = Math.floor(((birdX() - BIRD_R + g.offset - cx()) / g.zoom + cx() - STRIPE) / PERIOD);
        if (cleared > g.lastScored) {
          g.score += cleared - g.lastScored;
          g.lastScored = cleared;
          setScore(g.score);
        }

        if (hits()) {
          setGameMode("over");
          const prev = Number(localStorage.getItem(BEST_KEY) ?? 0);
          if (g.score > prev) {
            localStorage.setItem(BEST_KEY, String(g.score));
            setBest(g.score);
          }
        }
      } else if (g.mode === "over") {
        // Let the sparrow tumble to the ground.
        if (g.birdY + BIRD_R < g.H) {
          g.vy = Math.min(MAX_FALL, g.vy + GRAVITY * dt);
          g.birdY = Math.min(g.H - BIRD_R, g.birdY + g.vy * dt);
        }
      }

      drawStripes();
      const birdIn =
        g.mode === "waiting" ? 0 : g.mode === "intro" ? easeOutBack(Math.max(0, Math.min(1, (g.t - ZOOM_TIME) / OPEN_TIME))) : 1;
      drawBird(birdX(), g.birdY, birdIn);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const flap = () => {
    const g = game.current;
    if (g.mode === "ready") setGameMode("playing");
    if (g.mode === "ready" || g.mode === "playing") {
      g.vy = FLAP;
      g.wing = 0;
    }
  };

  const restart = () => {
    const g = game.current as typeof game.current & { reset?: () => void };
    g.reset?.();
    setGameMode("ready");
  };

  // Keyboard: Space / ↑ to fly, Enter to replay, Esc to leave.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onExit();
      } else if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        if (game.current.mode === "over" && game.current.t > 0.6) restart();
        else flap();
      } else if (e.key === "Enter" && game.current.mode === "over") {
        restart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  // Sunflowers and sparkles drifting over the game.
  const floaters = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        emoji: i % 2 === 0 ? "🌻" : "✨",
        left: 4 + ((i * 37) % 92),
        top: 6 + ((i * 53) % 84),
        size: 18 + ((i * 7) % 16),
        duration: 5 + (i % 5),
        delay: (i % 7) * 0.4,
      })),
    [],
  );

  const playable = mode === "ready" || mode === "playing" || mode === "over";

  return (
    <div
      className="absolute inset-0 touch-none select-none overflow-hidden"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        flap();
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <AnimatePresence>
        {playable && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            aria-hidden
          >
            {floaters.map((f, i) => (
              <motion.span
                key={i}
                className="absolute"
                style={{ left: `${f.left}%`, top: `${f.top}%`, fontSize: f.size, opacity: 0.85 }}
                animate={{ y: [0, -14, 0], rotate: [-8, 8, -8] }}
                transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: "easeInOut" }}
              >
                {f.emoji}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score */}
      {(mode === "playing" || mode === "over") && (
        <div className="pointer-events-none absolute inset-x-0 top-6 text-center font-display text-5xl font-bold text-[var(--color-ink)] drop-shadow-[0_2px_0_rgba(255,255,255,0.9)]">
          {score}
        </div>
      )}

      {/* Back to the site */}
      <motion.button
        type="button"
        onClick={onExit}
        className="nav-tab matte-pink absolute left-4 top-4 z-10 px-4 py-2 font-display text-sm font-bold sm:left-6 sm:top-6"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: active ? 1 : 0, y: active ? 0 : -8 }}
        transition={{ delay: active ? 0.3 : 0 }}
      >
        ← Back to the site
      </motion.button>

      <AnimatePresence>
        {mode === "ready" && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-[14%] flex justify-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className="matte-paper border-soft shadow-paper-sm rounded-2xl px-6 py-3 text-center">
              <p className="font-display text-xl font-bold text-[var(--color-ink)]">Stripe Flutter ✨</p>
              <p className="font-hand text-base text-[var(--color-ink)]">
                Tap, click or press Space to fly through the stripes
              </p>
            </div>
          </motion.div>
        )}

        {mode === "over" && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.3 }}
          >
            <div className="matte-paper border-soft shadow-paper-lg w-[min(22rem,86vw)] rounded-3xl px-7 py-6 text-center">
              <p className="font-display text-2xl font-bold text-[var(--color-ink)]">Oops! 🌻</p>
              <p className="mt-2 font-hand text-lg text-[var(--color-ink)]">
                Score <b>{score}</b> · Best <b>{Math.max(best, score)}</b>
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="nav-tab matte-yellow px-4 py-2 font-display text-sm font-bold"
                >
                  Play again
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="nav-tab matte-pink px-4 py-2 font-display text-sm font-bold"
                >
                  Back to the site
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
