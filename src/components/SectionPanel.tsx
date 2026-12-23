"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { sections, type SectionId } from "@/lib/sections";
import type { TabId } from "@/components/Navigation";
import { AboutSection } from "@/components/sections/AboutSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { PersonalLifeSection } from "@/components/sections/PersonalLifeSection";
import { GeekOutSection } from "@/components/sections/GeekOutSection";
import { StickyNote } from "@/components/scrapbook/StickyNote";
import { SECTION_TEXT } from "@/lib/text-sizes";

const sectionComponents: Record<SectionId, React.ComponentType> = {
  about: AboutSection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  "personal-life": PersonalLifeSection,
  "geek-out": GeekOutSection,
};

const sectionNoteColor: Record<SectionId, "white" | "yellow" | "pink"> = {
  about: "yellow",
  experience: "pink",
  projects: "yellow",
  "personal-life": "white",
  "geek-out": "yellow",
};

/** Tab order, left to right, matching the navigation (company tab last). */
const tabOrder: TabId[] = [...sections.map((s) => s.id), "company"];

/**
 * Pages sit on the inside of a ring, like a curved gallery wall, with the
 * viewer at its centre. Changing tab turns the whole ring: moving to a tab
 * further right sends the current page sweeping off to the left edge of the
 * screen while the next page swings in from the right (and the reverse when
 * moving back). `dir` is +1 (forward) or -1 (back).
 */
const RING_RADIUS = 1100; // px from the page to the centre of the ring
const TURN = 62; // degrees a page travels to leave the screen
/**
 * Jumping several tabs turns the ring through every page in between: it
 * speeds up out of the first, whips past the middle ones and eases into the
 * one picked. A single step is one smooth turn.
 */
type Speed = "single" | "first" | "mid" | "last";
const ringTurns: Record<Speed, { duration: number; ease: [number, number, number, number] }> = {
  single: { duration: 0.95, ease: [0.65, 0, 0.25, 1] },
  first: { duration: 0.42, ease: [0.55, 0, 0.9, 0.6] },
  mid: { duration: 0.2, ease: [0.3, 0.3, 0.7, 0.7] },
  last: { duration: 0.8, ease: [0.15, 0.6, 0.3, 1] },
};
type Turn = { dir: number; speed: Speed };

/** Rotate around the ring's centre (in front of the page), not the page's own. */
function ringTransform({ rotateY }: { rotateY?: string | number }) {
  const angle = typeof rotateY === "number" ? `${rotateY}deg` : rotateY ?? "0deg";
  return `translateZ(${RING_RADIUS}px) rotateY(${angle}) translateZ(-${RING_RADIUS}px)`;
}

const turn: Variants = {
  enter: ({ dir }: Turn) => ({ rotateY: dir * -TURN, opacity: 0.4 }),
  center: ({ speed }: Turn) => ({
    rotateY: 0,
    opacity: 1,
    transition: {
      rotateY: ringTurns[speed],
      opacity: { duration: Math.min(0.5, ringTurns[speed].duration), ease: "easeOut" },
    },
  }),
  exit: ({ dir, speed }: Turn) => ({
    rotateY: dir * TURN,
    opacity: 0,
    transition: {
      rotateY: ringTurns[speed],
      opacity: { duration: ringTurns[speed].duration, ease: [0.7, 0, 1, 1] },
    },
  }),
};

/** Plain cross-fade for people who've asked their OS for less motion. */
const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

type SectionPanelProps = {
  active: TabId;
  /** Content for the recruiter-only company tab. */
  companySection?: React.ReactNode;
};

export function SectionPanel({ active, companySection }: SectionPanelProps) {
  const reduceMotion = useReducedMotion();

  // The page on the ring right now. It walks tab by tab towards `active`.
  const [shown, setShown] = useState<{ tab: TabId } & Turn>({ tab: active, dir: 1, speed: "single" });
  const shownRef = useRef(shown);
  shownRef.current = shown;
  useEffect(() => {
    const from = tabOrder.indexOf(shownRef.current.tab);
    const to = tabOrder.indexOf(active);
    if (from === to) return;
    if (reduceMotion) {
      setShown({ tab: active, dir: 1, speed: "single" });
      return;
    }
    const dir = to > from ? 1 : -1;
    const path: TabId[] = [];
    for (let i = from + dir; dir > 0 ? i <= to : i >= to; i += dir) path.push(tabOrder[i]);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 0;
    path.forEach((tab, i) => {
      const speed: Speed =
        path.length === 1 ? "single" : i === 0 ? "first" : i === path.length - 1 ? "last" : "mid";
      timers.push(setTimeout(() => setShown({ tab, dir, speed }), at * 1000));
      at += ringTurns[speed].duration;
    });
    // Picking again mid-turn carries on from whatever page is showing.
    return () => timers.forEach(clearTimeout);
  }, [active, reduceMotion]);

  const tab = shown.tab;
  const isPinterest = tab === "personal-life";
  const Component = tab === "company" ? null : sectionComponents[tab];
  const custom: Turn = { dir: shown.dir, speed: shown.speed };

  return (
    // Perspective gives the ring its depth. The eye sits near the top of the
    // page so tall sections still turn naturally; the body clips overflow-x.
    <div style={{ perspective: 1600, perspectiveOrigin: "50% 360px" }}>
    <AnimatePresence mode="popLayout" initial={false} custom={custom}>
      <motion.div
        key={tab}
        custom={custom}
        variants={reduceMotion ? fade : turn}
        initial="enter"
        animate="center"
        exit="exit"
        transformTemplate={reduceMotion ? undefined : ringTransform}
        style={{ transformOrigin: "50% 50%", backfaceVisibility: "hidden", ...SECTION_TEXT }}
        className="relative"
      >
        {!Component ? (
          <StickyNote color="pink" variant="plain" className="relative z-10">
            {companySection}
          </StickyNote>
        ) : isPinterest ? (
          <div
            className="pin-board-shell matte-paper border-soft shadow-paper-sm relative z-10 bg-[var(--color-note-white)]"
            data-lenis-prevent
          >
            <Component />
          </div>
        ) : tab === "geek-out" ? (
          // The board breaks out of the page column to fill the screen. It's an
          // inner div so the ring still turns every page around the same centre.
          <div
            className="relative left-1/2 z-10 -translate-x-1/2"
            style={{ width: "min(100vw - clamp(1rem, 4vw, 4rem), 100rem)" }}
          >
            <Component />
          </div>
        ) : (
          <StickyNote
            color={sectionNoteColor[tab as SectionId]}
            variant="plain"
            className="relative z-10"
          >
            <Component />
          </StickyNote>
        )}
      </motion.div>
    </AnimatePresence>
    </div>
  );
}
