"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "lenis/react";
import { Background } from "@/components/Background";
import { HomeSunflower } from "@/components/scrapbook/Doodles";
import { Navigation, type TabId } from "@/components/Navigation";
import { SectionPanel } from "@/components/SectionPanel";
import { HeroIntro } from "@/components/scrapbook/HeroIntro";
import { ContactButton } from "@/components/scrapbook/ContactButton";
import { SparkleTrail } from "@/components/scrapbook/SparkleTrail";
import { GameLauncher } from "@/components/game/GameLauncher";
import { CompanySection } from "@/components/recruiter/CompanySection";
import { sections } from "@/lib/sections";
import type { RecruiterPage } from "@/lib/recruiter-pages";

type HomeViewProps = {
  /** Set on private recruiter pages to add the "Kareena at <company>" tab. */
  company?: RecruiterPage;
};

/**
 * The first screen is the hero (cloud, photos, CS card), centred to fill it,
 * the section pills right underneath and a little "scroll" arrow. Below a soft
 * margin sit the sections themselves. Picking a pill (or the arrow) glides the
 * page down until the pills sit at the top, where they stay while you scroll;
 * from then on tabs turn with the ring carousel.
 */
export function HomeView({ company }: HomeViewProps) {
  const [active, setActive] = useState<TabId>("about");
  const [stuck, setStuck] = useState(false);
  // The page is the front face of the cube when the game opens.
  const pageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // The company tab has no subtitle line; the other tabs keep theirs.
  const subtitle =
    active === "company" ? undefined : sections.find((s) => s.id === active)!.subtitle;

  // An invisible marker right above the pills: where they naturally sit.
  const markerRef = useRef<HTMLDivElement>(null);
  // Where the sections start, one "page" below the home screen.
  const sectionsRef = useRef<HTMLDivElement>(null);
  const sectionsTop = () => {
    const navH = navRef.current?.offsetHeight ?? 0;
    return window.scrollY + (sectionsRef.current?.getBoundingClientRect().top ?? 0) - navH - 8;
  };
  /** True once the pills have reached the top and are stuck there. */
  const stuckNow = () => (markerRef.current?.getBoundingClientRect().top ?? 1) <= 0.5;

  /** Glide down until the pills sit at the top of the screen. */
  const glideToSections = () => {
    // Two frames: let a newly picked section render (and grow the page) first.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const target = sectionsTop();
        if (Math.abs(window.scrollY - target) < 4) return;
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(target, { duration: 1.3, easing: (t) => 1 - (1 - t) ** 4 });
        } else {
          window.scrollTo({ top: target, behavior: "smooth" });
        }
      }),
    );
  };

  // Page snap, like a PDF in single-page view: scroll freely, but if you stop
  // part-way between the home page and the sections page, it quickly finishes
  // the move in the direction you were going. Inside the sections nothing
  // snaps, and any new scroll takes over straight away.
  const sectionsTopRef = useRef(sectionsTop);
  sectionsTopRef.current = sectionsTop;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let snapping = false;
    let dir = 1;
    let lastY = window.scrollY;
    const settle = () => {
      if (snapping || lenis?.isStopped || document.documentElement.dataset.game !== undefined) return;
      const top = sectionsTopRef.current();
      const y = window.scrollY;
      if (y <= 4 || y >= top - 4) return; // resting on a page already
      snapping = true;
      const to = dir > 0 ? top : 0;
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(to, { duration: 0.55, easing: (t) => 1 - (1 - t) ** 3 });
      } else {
        window.scrollTo({ top: to, behavior: "smooth" });
      }
      // Done (or interrupted by a new scroll, which simply wins) by then.
      setTimeout(() => (snapping = false), 650);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      clearTimeout(timer);
      if (!snapping) timer = setTimeout(settle, 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, [lenis]);

  const pick = (id: TabId) => {
    setActive(id);
    // Only glide when the visitor is still up on the home screen.
    if (!stuckNow()) glideToSections();
  };

  // The pills show a picked tab only once they're stuck to the top.
  useEffect(() => {
    const onScroll = () => setStuck(stuckNow());
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <ContactButton />
      <GameLauncher pageRef={pageRef} />
      <SparkleTrail />
      <div ref={pageRef} className="relative [@media(min-width:1200px)_and_(min-height:760px)]:[--hero-h:48.6rem]">
        <Background />
        <HomeSunflower />
        {/* First screen: the hero, centred just above the pills. It's outside
            <main> so it can be wider than the sections. */}
        <div
          className="px-5 sm:px-8"
          // Centre hero + pills + arrow (about 40rem tall together, 20% more
          // when shown bigger) on the first screen.
          style={{ paddingTop: "max(1.5rem, calc((100svh - var(--hero-h, 40.5rem)) / 2))" }}
        >
          {/* On big screens the whole first screen is shown 20% bigger. The
              zoom is on a full-size (max-w-4xl) block, so nothing gets squeezed. */}
          <div data-hero-zoom className="mx-auto w-full max-w-4xl [@media(min-width:1200px)_and_(min-height:760px)]:[zoom:1.2]">
            <HeroIntro eyebrow={company ? `Hi ${company.company}, I'm` : undefined} />
          </div>
        </div>
        <main
          className={`relative mx-auto px-5 pb-24 sm:px-8 sm:pb-28 ${
            active === "personal-life" ? "max-w-5xl" : "max-w-4xl"
          }`}
        >
          <div ref={markerRef} aria-hidden />
          {/* Section pills: stick to the top once you scroll down to the sections. */}
          {/* Full screen width (not the sections' width), so all the pills fit on
              one line even at the bigger size and with a company tab. */}
          <div ref={navRef} className="sticky top-0 z-40 mx-[calc(50%-50vw)] px-3 py-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mx-auto w-fit px-3 py-2 [@media(min-width:1200px)_and_(min-height:760px)]:[zoom:1.2]"
            >
              <Navigation
                active={stuck ? active : null}
                onChange={pick}
                companyLabel={company && `Kareena at ${company.company}`}
              />
            </motion.div>
          </div>

          {/* Nudge to scroll, under the pills on the first screen. */}
          <div className="flex h-16 justify-center">
            <AnimatePresence>
              {!stuck && (
                <motion.button
                  type="button"
                  onClick={glideToSections}
                  className="flex flex-col items-center font-hand text-base text-[var(--color-muted)] [@media(min-width:1200px)_and_(min-height:760px)]:[zoom:1.2]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ delay: 0.2 }}
                  aria-label="Scroll down to the sections"
                >
                  <span>scroll to explore</span>
                  <motion.span
                    className="text-2xl leading-none text-[#e0789f]"
                    animate={{ y: [0, 7, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    ↓
                  </motion.span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* The rest of the first screen (as much room as above the hero), so
              the next "page" starts right at the bottom of the screen. */}
          <div
            aria-hidden
            style={{ height: "max(1.5rem, calc((100svh - var(--hero-h, 40.5rem)) / 2))" }}
          />

          <div className="h-12 sm:h-16" aria-hidden />

          <div ref={sectionsRef} aria-hidden />
          {subtitle && (
            <motion.p
              key={subtitle}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mb-5 text-center font-hand text-base text-[var(--color-muted)]"
            >
              🌻 {subtitle} 💫
            </motion.p>
          )}

          <SectionPanel
            active={active}
            companySection={company && <CompanySection page={company} />}
          />

          <footer className="mt-14 text-center font-hand text-sm text-[var(--color-muted)]">
            Kareena Vijay Doda · {new Date().getFullYear()}
          </footer>
        </main>
      </div>
    </>
  );
}
