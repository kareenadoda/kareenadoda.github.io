"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { storyParts, type Story, type StoryPart } from "@/lib/stories";
import { SECTION_TEXT } from "@/lib/text-sizes";

type FlipStoryProps = {
  /** The card as it normally looks: also the front face while it flips. */
  children: React.ReactNode;
  story?: Story;
  /** Custom labelled blocks for the back, instead of a `story`. */
  parts?: StoryPart[];
  title: string;
  subtitle?: string;
  period?: string;
  /** Colour of the back of the card. */
  color?: "white" | "yellow" | "pink";
};

const backColour = {
  white: "matte-paper bg-[var(--color-note-white)]",
  yellow: "matte-yellow",
  pink: "matte-pink",
};

/** Parts of a card with their own buttons can opt out of flipping it. */
const inNoFlip = (target: EventTarget) => target instanceof Element && !!target.closest("[data-no-flip]");

const OPEN_TIME = 0.85;
const CLOSE_TIME = 0.7;
const flipEase = [0.65, 0, 0.3, 1] as const;

/**
 * Double-tap (or double-click) a card and it lifts off the page, spins around
 * and grows to fill most of the screen, showing the story behind it on its
 * back: what was needed, what was built, what it achieved. Tap outside, press
 * Esc, the close button or double-tap again to put it back.
 */
export function FlipStory({ children, story, parts, title, subtitle, period, color = "white" }: FlipStoryProps) {
  const blocks = parts ?? (story && storyParts(story));
  const slotRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const openedAt = useRef(0);
  const [dim, setDim] = useState(false); // the backdrop behind the open card
  const lenis = useLenis();
  const reduceMotion = useReducedMotion();

  // Position, size and spin of the flying card.
  const top = useMotionValue(0);
  const left = useMotionValue(0);
  const width = useMotionValue(0);
  const height = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const rotateZ = useMotionValue(0);

  const target = () => {
    const w = Math.min(880, window.innerWidth * 0.92);
    const h = Math.min(window.innerHeight * 0.86, 680);
    return { top: (window.innerHeight - h) / 2, left: (window.innerWidth - w) / 2, width: w, height: h };
  };

  const fly = (to: { top: number; left: number; width: number; height: number }, spin: number, t: number) =>
    Promise.all([
      animate(top, to.top, { duration: t, ease: flipEase }),
      animate(left, to.left, { duration: t, ease: flipEase }),
      animate(width, to.width, { duration: t, ease: flipEase }),
      animate(height, to.height, { duration: t, ease: flipEase }),
      animate(rotateY, spin, { duration: t, ease: flipEase }),
      animate(rotateZ, [0, spin ? -4 : 4, 0], { duration: t, ease: "easeInOut" }),
    ]);

  const openCard = async () => {
    if (open || busy || !blocks || !slotRef.current) return;
    const r = slotRef.current.getBoundingClientRect();
    top.set(r.top);
    left.set(r.left);
    width.set(r.width);
    height.set(r.height);
    rotateY.set(0);
    openedAt.current = performance.now();
    setBusy(true);
    setOpen(true);
    setDim(true);
    lenis?.stop();
    await fly(target(), 180, reduceMotion ? 0 : OPEN_TIME);
    setBusy(false);
  };

  const closeCard = useCallback(async () => {
    if (!open || busy || !slotRef.current) return;
    setBusy(true);
    setDim(false);
    const r = slotRef.current.getBoundingClientRect();
    await fly({ top: r.top, left: r.left, width: r.width, height: r.height }, 0, reduceMotion ? 0 : CLOSE_TIME);
    setOpen(false);
    setBusy(false);
    lenis?.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, busy, reduceMotion, lenis]);

  // Esc closes; resizing keeps the open card centred.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCard();
    const onResize = () => {
      if (busy) return;
      const t = target();
      top.set(t.top);
      left.set(t.left);
      width.set(t.width);
      height.set(t.height);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, busy, closeCard, top, left, width, height]);

  // Phones: two quick taps on the same card.
  const lastTap = useRef(0);
  const onPointerUp = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch" || inNoFlip(e.target)) return;
    const now = performance.now();
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      openCard();
    } else {
      lastTap.current = now;
    }
  };

  return (
    <>
      <div
        ref={slotRef}
        className="group relative"
        // While the card is away, hide its slot completely. Opacity as well as
        // visibility: Safari keeps drawing the tilted photos (each on its own
        // layer) under visibility alone.
        style={{ visibility: open ? "hidden" : "visible", opacity: open ? 0 : 1 }}
        onDoubleClick={(e) => !inNoFlip(e.target) && openCard()}
        onPointerUp={onPointerUp}
        // Don't select words on a double-click.
        onMouseDown={(e) => e.detail > 1 && blocks && e.preventDefault()}
      >
        {children}
        {blocks && (
          <span className="pointer-events-none absolute bottom-2 right-3 z-20 font-hand text-xs text-[var(--color-muted)] opacity-60 transition-opacity duration-300 group-hover:opacity-100">
            double-tap for the story ✨
          </span>
        )}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && blocks && (
              <div className="fixed inset-0 z-[150]" style={SECTION_TEXT}>
                <motion.div
                  className="absolute inset-0 bg-[rgba(38,42,64,0.35)] backdrop-blur-[3px]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: dim ? 1 : 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  // The click that follows a double-tap mustn't close it again
                  // (with reduced motion the card opens instantly).
                  onClick={() => performance.now() - openedAt.current > 400 && closeCard()}
                />
                <div className="pointer-events-none absolute inset-0" style={{ perspective: 1800 }}>
                  <motion.div
                    className="pointer-events-auto absolute"
                    style={{ top, left, width, height, rotateY, rotateZ, transformStyle: "preserve-3d" }}
                    onDoubleClick={() => performance.now() - openedAt.current > 400 && closeCard()}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${title}: the story`}
                  >
                    {/* Front while it spins: just the name, role and dates in the
                        card's colour (no photos). */}
                    <div
                      className={`note-stitched border-soft absolute inset-0 overflow-hidden p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:p-8 ${backColour[color]}`}
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                      aria-hidden
                    >
                      <p className="font-display text-xl font-bold leading-tight text-[var(--color-ink)] sm:text-2xl">
                        {title}
                      </p>
                      {(subtitle || period) && (
                        <p className="mt-1 font-hand text-base text-[var(--color-muted)]">
                          {[subtitle, period].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    {/* Back: the story */}
                    <div
                      className={`note-stitched border-soft absolute inset-0 overflow-y-auto p-6 shadow-[0_30px_80px_rgba(0,0,0,0.3)] sm:p-9 ${backColour[color]}`}
                      style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                      data-lenis-prevent
                    >
                      <button
                        type="button"
                        onClick={closeCard}
                        className="absolute right-4 top-4 rounded-full bg-white/70 px-3 py-1 font-hand text-sm text-[var(--color-ink)] shadow-paper-sm transition hover:bg-white"
                        aria-label="Close the story"
                      >
                        close ✕
                      </button>
                      <p className="font-hand text-sm text-[var(--color-muted)]">The story behind</p>
                      <h3 className="mt-1 pr-20 font-display text-[1.75rem] font-bold leading-tight text-[var(--color-ink)] sm:text-[2.1rem]">
                        {title}
                      </h3>
                      {(subtitle || period) && (
                        <p className="mt-1 font-hand text-base text-[var(--color-muted)]">
                          {[subtitle, period].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <div className="mt-6 space-y-6">
                        {blocks.map((part) => (
                          <div key={part.label}>
                            <h4 className="font-display text-xl font-bold leading-tight tracking-tight text-[var(--color-rose-ink)]">
                              {part.label}
                            </h4>
                            <p className="mt-1.5 whitespace-pre-line font-hand text-base leading-relaxed text-[var(--color-ink)]">
                              {part.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
