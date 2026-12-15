"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { WashiTape } from "@/components/scrapbook/WashiTape";
import { StripeFlutter } from "./StripeFlutter";

type CubeState = "closed" | "opening" | "open" | "closing";

const PERSPECTIVE = 1400;
const LIFT_SCALE = 0.78; // how small the cube gets while it turns
const LIFT_Y = -26; // px, the "lift up"

type GameLauncherProps = {
  /** The whole page (background + content): the front face of the cube. */
  pageRef: React.RefObject<HTMLDivElement | null>;
};

/**
 * The 🎮 button above "Contact me". Clicking it lifts the page up, turns it
 * like the front of a cube so the game on the cube's right face comes round,
 * then settles back to full size and hands over to the game's own zoom.
 */
export function GameLauncher({ pageRef }: GameLauncherProps) {
  const [state, setState] = useState<CubeState>("closed");
  const [landed, setLanded] = useState(false);
  const faceRef = useRef<HTMLDivElement>(null);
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
    if (face) face.style.transform = cubeTransform(cube.current.theta + 90);
  }, [pageRef]);

  const tween = (duration: number, update: (v: number) => void, ease: [number, number, number, number]) =>
    animate(0, 1, {
      duration,
      ease,
      onUpdate: (v) => {
        update(v);
        apply();
      },
    });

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
      await tween(0.5, (v) => {
        cube.current.s = 1 - (1 - LIFT_SCALE) * v;
        cube.current.lift = LIFT_Y * v;
      }, [0.33, 1, 0.68, 1]);
      await tween(1.1, (v) => {
        cube.current.theta = -90 * v;
      }, [0.65, 0, 0.35, 1]);
      await tween(0.55, (v) => {
        cube.current.s = LIFT_SCALE + (1 - LIFT_SCALE) * v;
        cube.current.lift = LIFT_Y * (1 - v);
      }, [0.65, 0, 0.35, 1]);
    }
    setLanded(true);
    setState("open");
  };

  const close = useCallback(async () => {
    if (state !== "open") return;
    setState("closing");
    if (!reduceMotion) {
      await tween(0.45, (v) => {
        cube.current.s = 1 - (1 - LIFT_SCALE) * v;
        cube.current.lift = LIFT_Y * v;
      }, [0.33, 1, 0.68, 1]);
      await tween(1.0, (v) => {
        cube.current.theta = -90 * (1 - v);
      }, [0.65, 0, 0.35, 1]);
      await tween(0.5, (v) => {
        cube.current.s = LIFT_SCALE + (1 - LIFT_SCALE) * v;
        cube.current.lift = LIFT_Y * (1 - v);
      }, [0.65, 0, 0.35, 1]);
    }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reduceMotion, lenis, pageRef]);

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
            style={{ transform: cubeTransform(90), backfaceVisibility: "hidden", willChange: "transform" }}
            role="dialog"
            aria-label="Stripe Flutter game"
          >
            <StripeFlutter active={landed} onExit={close} />
          </div>
        </>
      )}
    </>
  );
}
