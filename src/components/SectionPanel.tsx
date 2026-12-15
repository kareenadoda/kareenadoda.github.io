"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { sections, type SectionId } from "@/lib/sections";
import type { TabId } from "@/components/Navigation";
import { AboutSection } from "@/components/sections/AboutSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { PersonalLifeSection } from "@/components/sections/PersonalLifeSection";
import { GeekOutSection } from "@/components/sections/GeekOutSection";
import { StickyNote } from "@/components/scrapbook/StickyNote";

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
  projects: "white",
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
const ringTurn = { duration: 0.95, ease: [0.65, 0, 0.25, 1] as const };

/** Rotate around the ring's centre (in front of the page), not the page's own. */
function ringTransform({ rotateY }: { rotateY?: string | number }) {
  const angle = typeof rotateY === "number" ? `${rotateY}deg` : rotateY ?? "0deg";
  return `translateZ(${RING_RADIUS}px) rotateY(${angle}) translateZ(-${RING_RADIUS}px)`;
}

const turn: Variants = {
  enter: (dir: number) => ({ rotateY: dir * -TURN, opacity: 0.4 }),
  center: {
    rotateY: 0,
    opacity: 1,
    transition: { rotateY: ringTurn, opacity: { duration: 0.5, ease: "easeOut" } },
  },
  exit: (dir: number) => ({
    rotateY: dir * TURN,
    opacity: 0,
    transition: { rotateY: ringTurn, opacity: { duration: 0.95, ease: [0.7, 0, 1, 1] } },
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
  const isPinterest = active === "personal-life";
  const Component = active === "company" ? null : sectionComponents[active];
  const reduceMotion = useReducedMotion();

  // Remember the previous tab so we know which way to turn.
  const [shown, setShown] = useState({ tab: active, dir: 1 });
  if (shown.tab !== active) {
    setShown({
      tab: active,
      dir: tabOrder.indexOf(active) >= tabOrder.indexOf(shown.tab) ? 1 : -1,
    });
  }
  const dir = shown.tab === active ? shown.dir : 1;

  return (
    // Perspective gives the ring its depth. The eye sits near the top of the
    // page so tall sections still turn naturally; the body clips overflow-x.
    <div style={{ perspective: 1600, perspectiveOrigin: "50% 360px" }}>
    <AnimatePresence mode="popLayout" initial={false} custom={dir}>
      <motion.div
        key={active}
        custom={dir}
        variants={reduceMotion ? fade : turn}
        initial="enter"
        animate="center"
        exit="exit"
        transformTemplate={reduceMotion ? undefined : ringTransform}
        style={{ transformOrigin: "50% 50%", backfaceVisibility: "hidden" }}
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
        ) : (
          <StickyNote
            color={sectionNoteColor[active as SectionId]}
            variant="plain"
            tape={active === "geek-out"}
            tapeVariant="yellow"
            hoverWiggle={active !== "geek-out"}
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
