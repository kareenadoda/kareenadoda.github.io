"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { Background } from "@/components/Background";
import { PinkBlob } from "@/components/scrapbook/PinkBlob";
import { WashiTape } from "@/components/scrapbook/WashiTape";
import { StripeFlutter } from "./StripeFlutter";

type CubeState = "closed" | "opening" | "open" | "closing" | "psych";

const PERSPECTIVE = 1400;
const LIFT_SCALE = 0.78; // how small the cube gets while it turns
const LIFT_Y = -26; // px, the "lift up"
const PSYCH = "Psych!";
const PSYCH_MS = 1800; // how long the secret left screen stays once it has landed
const SWIPE_PX = 40; // sideways distance that counts as a swipe

type GameLauncherProps = {
  /** The whole page (background + content): the front face of the cube. */
  pageRef: React.RefObject<HTMLDivElement | null>;
};

/**
 * The 🎮 button above "Contact me". Clicking it lifts the page up, turns it
 * like the front of a cube so the game on the cube's right face comes round,
 * then settles back to full size and hands over to the game's own zoom.
 *
 * Easter egg: pressing ← or swiping sideways while the cube is moving turns it
 * to a secret left face instead, which says "Psych!" and goes back home.
 */
export function GameLauncher({ pageRef }: GameLauncherProps) {
  const [state, setState] = useState<CubeState>("closed");
  const [landed, setLanded] = useState(false);
  const [psychShown, setPsychShown] = useState(false);
  const faceRef = useRef<HTMLDivElement>(null);
  const leftFaceRef = useRef<HTMLDivElement>(null);
  // True only while the cube is on its way to or from the game.
  const moving = useRef(false);
  // Stops the running tween; whoever awaits it gets `false` and bows out.
  const interrupt = useRef<(() => void) | null>(null);
  const cube = useRef({ theta: 0, s: 1, lift: 0 });
  // Where the visitor was, to come back to after the game.
  const savedScroll = useRef(0);
  // The page's screen-pinned layers (stripes, floating emojis) we nudged.
  const pinned = useRef<HTMLElement[]>([]);
  const lenis = useLenis();
  const reduceMotion = useReducedMotion();

  // Glide up out of the way when the contact cards fan out below us.
  const [contactOpen, setContactOpen] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setContactOpen(html.dataset.contact === "open");
    const observer = new MutationObserver(sync);
    observer.observe(html, { attributes: true, attributeFilter: ["data-contact"] });
    return () => observer.disconnect();
  }, []);

  const cubeTransform = (rotate: number) => {
    const W = window.innerWidth;
    const { s, lift } = cube.current;
    return `perspective(${PERSPECTIVE}px) translateY(${lift}px) scale3d(${s}, ${s}, ${s}) translateZ(${-W / 2}px) rotateY(${rotate}deg) translateZ(${W / 2}px)`;
  };

  const apply = useCallback(() => {
    const page = pageRef.current;
    const face = faceRef.current;
    if (page) page.style.transform = cubeTransform(cube.current.theta);
    const left = leftFaceRef.current;
    if (face) face.style.transform = cubeTransform(cube.current.theta + 90);
    if (left) left.style.transform = cubeTransform(cube.current.theta - 90);
  }, [pageRef]);

  /** Resolves true when it finishes, false if it was interrupted. */
  const tween = (duration: number, update: (v: number) => void, ease: [number, number, number, number]) =>
    new Promise<boolean>((resolve) => {
      const controls = animate(0, 1, {
        duration,
        ease,
        onUpdate: (v) => {
          update(v);
          apply();
        },
        onComplete: () => {
          interrupt.current = null;
          resolve(true);
        },
      });
      interrupt.current = () => {
        interrupt.current = null;
        controls.stop();
        resolve(false);
      };
    });

  const liftUp = (duration: number) =>
    tween(duration, (v) => {
      cube.current.s = 1 - (1 - LIFT_SCALE) * v;
      cube.current.lift = LIFT_Y * v;
    }, [0.33, 1, 0.68, 1]);

  const turnTo = (to: number, duration: number) => {
    const from = cube.current.theta;
    return tween(duration, (v) => {
      cube.current.theta = from + (to - from) * v;
    }, [0.65, 0, 0.35, 1]);
  };

  const settleDown = (duration: number) =>
    tween(duration, (v) => {
      cube.current.s = LIFT_SCALE + (1 - LIFT_SCALE) * v;
      cube.current.lift = LIFT_Y * (1 - v);
    }, [0.65, 0, 0.35, 1]);

  const open = async () => {
    if (state !== "closed") return;
    const page = pageRef.current;
    if (!page) return;
    lenis?.stop();
    document.documentElement.dataset.game = "open";
    cube.current = { theta: 0, s: 1, lift: 0 };
    setState("opening");
    // Freeze just what's on screen into a screen-sized window, so only that
    // part lifts and turns (not the whole tall page hanging off it).
    const y = window.scrollY;
    savedScroll.current = y;
    Object.assign(page.style, {
      position: "fixed",
      inset: "0",
      overflow: "hidden",
      transformOrigin: "50% 50%",
    });
    page.scrollTop = y;
    // Inside the frozen window, screen-pinned layers would scroll away with
    // the content: shift them back down so they still fill the screen.
    pinned.current = Array.from(page.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && getComputedStyle(c).position === "fixed",
    );
    pinned.current.forEach((c) => (c.style.translate = `0 ${y}px`));
    page.style.backfaceVisibility = "hidden";
    page.style.willChange = "transform";
    await new Promise(requestAnimationFrame); // let the game face mount
    apply();

    if (reduceMotion) {
      cube.current.theta = -90;
      apply();
    } else {
      moving.current = true;
      if (!(await liftUp(0.5))) return;
      if (!(await turnTo(-90, 1.1))) return;
      if (!(await settleDown(0.55))) return;
      moving.current = false;
    }
    setLanded(true);
    setState("open");
  };

  /** Un-freeze the page and put everything back as it was. */
  const restorePage = () => {
    const page = pageRef.current;
    if (page) {
      Object.assign(page.style, {
        transform: "",
        transformOrigin: "",
        backfaceVisibility: "",
        willChange: "",
        position: "",
        inset: "",
        overflow: "",
      });
      pinned.current.forEach((c) => (c.style.translate = ""));
      pinned.current = [];
      // Back to exactly where they were, in the same frame (no jump).
      // "instant": the site's CSS makes scrolling smooth, which would glide
      // down from the top instead.
      window.scrollTo({ top: savedScroll.current, behavior: "instant" });
      lenis?.scrollTo(savedScroll.current, { immediate: true, force: true });
    }
    delete document.documentElement.dataset.game;
    setLanded(false);
    setState("closed");
    lenis?.start();
  };

  const close = useCallback(async () => {
    if (state !== "open") return;
    setState("closing");
    if (!reduceMotion) {
      moving.current = true;
      if (!(await liftUp(0.45))) return;
      if (!(await turnTo(0, 1.0))) return;
      if (!(await settleDown(0.5))) return;
      moving.current = false;
    }
    restorePage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reduceMotion, lenis, pageRef]);

  /** The easter egg: swing round to the left face, tease, and go home. */
  const psych = async () => {
    if (!moving.current) return;
    moving.current = false;
    interrupt.current?.();
    setLanded(false);
    setState("psych");
    // Pick up from wherever the cube is right now, so nothing jumps.
    const { theta, s, lift } = cube.current;
    await tween(0.8 + (0.5 * (90 - theta)) / 90, (v) => {
      const up = Math.min(1, v * 3); // fully lifted early in the turn
      cube.current.theta = theta + (90 - theta) * v;
      cube.current.s = s + (LIFT_SCALE - s) * up;
      cube.current.lift = lift + (LIFT_Y - lift) * up;
    }, [0.65, 0, 0.35, 1]);
    setPsychShown(true); // starts writing while the screen is still landing
    await settleDown(0.5);
    await new Promise((done) => setTimeout(done, PSYCH_MS));
    await liftUp(0.45);
    await turnTo(0, 1.0);
    await settleDown(0.5);
    setPsychShown(false);
    restorePage();
  };
  const psychRef = useRef(psych);
  psychRef.current = psych;

  // Listen for ← and sideways swipes (finger or trackpad) mid-move only.
  const listening = state === "opening" || state === "closing";
  useEffect(() => {
    if (!listening) return;
    let start: { x: number; y: number } | null = null;
    let wheelX = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft") return;
      e.preventDefault();
      psychRef.current();
    };
    const onTouchStart = (e: TouchEvent) => {
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!start) return;
      const dx = Math.abs(e.touches[0].clientX - start.x);
      const dy = Math.abs(e.touches[0].clientY - start.y);
      if (dx > SWIPE_PX && dx > dy * 1.5) psychRef.current();
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // don't let the browser swipe back a page
      wheelX += e.deltaX;
      if (Math.abs(wheelX) > SWIPE_PX) psychRef.current();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true, capture: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart, { capture: true });
      window.removeEventListener("touchmove", onTouchMove, { capture: true });
      window.removeEventListener("wheel", onWheel, { capture: true });
    };
  }, [listening]);

  return (
    <>
      <motion.div
        className="floating-fab fixed bottom-[5.25rem] right-5 z-50 sm:bottom-[6.25rem] sm:right-8"
        animate={{ y: contactOpen ? -140 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        <motion.button
          type="button"
          onClick={open}
          className="nav-tab matte-yellow relative px-5 pb-2.5 pt-3.5 text-2xl leading-none"
          style={{ rotate: "3deg" }}
          whileHover={{ scale: 1.08, rotate: -3 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Play Stripe Flutter, a little game"
          title="Play a little game ✨"
        >
          <WashiTape
            variant="pink-stripe"
            className="absolute -top-1.5 left-1/2 z-20 h-3! w-6! -translate-x-1/2 rounded-sm!"
            rotation={4}
          />
          <span className="relative">🎮</span>
        </motion.button>
      </motion.div>

      {state !== "closed" && (
        <>
          {/* What's behind the cube while it turns */}
          <div
            className="fixed inset-0 -z-30"
            style={{ background: "radial-gradient(circle at 50% 40%, #4a4f72 0%, #262a40 70%)" }}
            aria-hidden
          />
          <div
            ref={faceRef}
            className="fixed inset-0 z-[200] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
            style={{ transform: cubeTransform(cube.current.theta + 90), backfaceVisibility: "hidden", willChange: "transform" }}
            role="dialog"
            aria-label="Stripe Flutter game"
          >
            <StripeFlutter active={landed} onExit={close} />
          </div>
          {/* The secret left face */}
          {state !== "open" && (
            <div
              ref={leftFaceRef}
              className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
              style={{ transform: cubeTransform(cube.current.theta - 90), backfaceVisibility: "hidden", willChange: "transform" }}
            >
              <Background />
              {psychShown && (
                // The home screen's pink cloud, with the same lettering as "Kareena!"
                <div
                  role="img"
                  aria-label={PSYCH}
                  className="relative w-[var(--cloud-w)]"
                  style={{ "--cloud-w": "min(90vw, 760px)" } as React.CSSProperties}
                >
                  <WashiTape
                    variant="white"
                    className="absolute left-1/2 top-[6%] z-30 w-[4.5rem] -translate-x-1/2 sm:w-24"
                    rotation={6}
                  />
                  <PinkBlob size="hero-xl">
                    <span
                      className="relative -left-[0.14em] whitespace-nowrap font-display font-bold leading-none tracking-tight text-[var(--color-ink)]"
                      style={{ fontSize: "calc(var(--cloud-w) * 0.175)" }}
                    >
                      {/* One letter at a time, done with a beat to spare */}
                      {PSYCH.split("").map((letter, i) => (
                        <motion.span
                          key={i}
                          className="inline-block"
                          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{ delay: 0.2 + i * 0.12, duration: 0.35, ease: "easeOut" }}
                        >
                          {letter}
                        </motion.span>
                      ))}
                    </span>
                  </PinkBlob>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}
