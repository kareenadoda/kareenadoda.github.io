"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, stagger, useAnimate, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { rainShower } from "@/lib/rain";
import { sparkleBurst } from "@/lib/sparkles";
import { PinkBlob } from "./PinkBlob";
import { WashiTape } from "./WashiTape";
import { PhotoPolaroid } from "./PhotoPolaroid";
import { profile, images } from "@/lib/profile";

/**
 * Company greetings ("Hi Example Company, I'm") stay on one line above
 * "Kareena!", so longer ones step down in size to keep the cloud balanced.
 */
/** Every text size inside the cloud, 10% smaller than the site's usual ones. */
const CLOUD_TEXT = {
  "--text-sm": "0.7875rem",
  "--text-base": "0.9rem",
  "--text-lg": "1.0125rem",
  "--text-xl": "1.125rem",
  "--text-2xl": "1.35rem",
  "--text-3xl": "1.6875rem",
  "--text-4xl": "2.025rem",
  "--text-5xl": "2.7rem",
  "--text-6xl": "3.375rem",
  "--text-7xl": "4.05rem",
} as React.CSSProperties;

function eyebrowSize(text: string) {
  if (text.length <= 10) return "text-2xl sm:text-3xl"; // "Hello, I'm"
  if (text.length <= 16) return "text-xl sm:text-2xl"; // short company names
  if (text.length <= 24) return "text-base sm:text-lg lg:text-xl"; // longer company names
  return "text-sm sm:text-base lg:text-lg";
}

/**
 * Rude words that swap the visitor's text for a comeback. "ass", "lame" and
 * "silly" only count as whole words (so "class", "lament" or "sillier" are fine,
 * and they're answered once the next space or punctuation mark is typed); the rest match word starts,
 * which also catches "stupidest", "shitty" and so on. The visitor's text
 * stays; the comeback is typed out after it in grey.
 */
const RUDE = /\b(dumb|bitch|stupid|shit)|\b(ass(es|hole|holes)?|lame|silly)(?=[^a-z])/gi;
const COMEBACK = "Don't badmouth me :D";

/** Compliments (these exact words) get a thank-you instead, in the same grey. */
const COMPLIMENT = /\b(so cute|beautiful)/gi;
const THANKS = "(Thanks I know! :D )";

/** Words start soft and hidden; the intro reveals them (see HeroIntro). */
const hiddenWord: React.CSSProperties = {
  opacity: 0,
  filter: "blur(6px)",
  transform: "translateY(8px)",
};

type HeroIntroProps = {
  eyebrow?: string;
  headline?: string;
  tagline?: string;
  subline?: string;
  /** Called once the opening is over and the cloud has landed in its spot. */
  onLanded?: () => void;
};

export function HeroIntro({
  eyebrow = "Hello, I'm",
  headline = "Kareena!",
  tagline = profile.tagline,
  subline = profile.introSubline,
  onLanded,
}: HeroIntroProps) {
  const [cloud, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  // Until the intro finishes, a cover hides everything except the cloud.
  const [introDone, setIntroDone] = useState(false);
  const lenis = useLenis();
  const typeRef = useRef<HTMLSpanElement>(null);
  // The full-screen cover: its middle is "the centre of the screen", measured
  // in the same units as the cloud (Safari reports sizes inside a CSS zoom
  // differently from Chrome, so we never compare against innerWidth).
  const coverRef = useRef<HTMLDivElement>(null);
  const autoTyping = useRef(false);
  const onLandedRef = useRef(onLanded);
  onLandedRef.current = onLanded;

  const rudeSeen = useRef(0);
  const complimentSeen = useRef(0);

  // The browser's own beforeinput (React's onBeforeInput doesn't fire for
  // every kind of typing), to cap the length and keep new letters typed after
  // a grey comeback out of it, in the normal colour.
  useEffect(() => {
    const el = typeRef.current;
    if (!el) return;
    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType === "deleteContentBackward") {
        if (!autoTyping.current && eraseWithComeback(el)) e.preventDefault();
        return;
      }
      if (!e.inputType.startsWith("insert")) return; // other deleting is fine
      if (autoTyping.current || typedText(el).length >= 120) {
        e.preventDefault();
        return;
      }
      const sel = window.getSelection();
      const node = sel?.anchorNode;
      if (!sel || !node || !e.data || !sel.isCollapsed) return;
      // Is the caret sitting right at the end of a comeback? Either inside it,
      // at its last letter, or just after it in the line itself.
      let note: HTMLElement | null = null;
      if (node === el) {
        const before = el.childNodes[sel.anchorOffset - 1];
        if (before instanceof HTMLElement && before.dataset.comeback) note = before;
      } else {
        const inside = (node instanceof HTMLElement ? node : node.parentElement)?.closest<HTMLElement>(
          "[data-comeback]",
        );
        const atEnd =
          node instanceof Text
            ? sel.anchorOffset === node.length && node === inside?.lastChild
            : sel.anchorOffset === node.childNodes.length;
        if (inside && atEnd) note = inside;
      }
      if (!note) return;
      e.preventDefault();
      let after = note.nextSibling;
      if (!(after instanceof Text)) {
        after = document.createTextNode("");
        note.after(after);
      }
      const text = after as Text;
      text.insertData(0, e.data);
      const range = document.createRange();
      range.setStart(text, e.data.length);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => el.removeEventListener("beforeinput", onBeforeInput);
  }, []);

  /**
   * Backspacing the "D" of "Don't badmouth me" takes the rest of the comeback
   * and the (rude) word before it with it. Returns true when it did.
   */
  const eraseWithComeback = (el: HTMLElement) => {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    if (!sel || !node || !sel.isCollapsed) return false;
    // Which comeback is the caret in (or just after), and what's before it there?
    let note: HTMLElement | null = null;
    let before = "";
    if (node === el) {
      const prev = el.childNodes[sel.anchorOffset - 1];
      if (prev instanceof HTMLElement && prev.dataset.comeback) {
        note = prev;
        before = prev.textContent ?? "";
      }
    } else {
      note = (node instanceof HTMLElement ? node : node.parentElement)?.closest<HTMLElement>(
        "[data-comeback]",
      ) ?? null;
      if (note && node instanceof Text) before = node.data.slice(0, sel.anchorOffset);
    }
    if (!note || note.dataset.comeback !== "rude" || before.trimStart().length !== 1) return false; // not the "D"
    // Drop the comeback, then the last word before it.
    const prevText = note.previousSibling;
    note.remove();
    let caretNode: Text;
    if (prevText instanceof Text) {
      prevText.data = prevText.data.replace(/\S+\s*$/, "");
      caretNode = prevText;
    } else {
      caretNode = document.createTextNode("");
      el.insertBefore(caretNode, el.firstChild);
    }
    const range = document.createRange();
    range.setStart(caretNode, caretNode.length);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  };

  /** What the visitor typed, leaving out our grey comebacks. */
  const typedText = (el: HTMLElement) =>
    Array.from(el.childNodes)
      .filter((n) => !(n instanceof HTMLElement && n.dataset.comeback))
      .map((n) => n.textContent ?? "")
      .join("");

  /**
   * Someone typed something mean: keep their text and type a grey comeback
   * after it. It goes in its own span (still erasable like any other text),
   * and nothing is blurred or re-set, so the caret and scroll stay put.
   */
  const comeback = (kind: "rude" | "thanks") => {
    const el = typeRef.current;
    if (!el || autoTyping.current) return;
    autoTyping.current = true;
    const note = document.createElement("span");
    note.dataset.comeback = kind;
    note.style.color = "var(--color-muted)";
    el.appendChild(note);
    const prefix = /\s$/.test(typedText(el)) ? "" : " ";
    const text = prefix + (kind === "rude" ? COMEBACK : THANKS);
    let i = 0;
    const tick = () => {
      note.textContent = text.slice(0, ++i);
      if (i < text.length) {
        setTimeout(tick, 70);
        return;
      }
      autoTyping.current = false;
      // Carry on typing after the comeback, without scrolling anywhere.
      if (document.activeElement === el) {
        const range = document.createRange();
        range.setStartAfter(note);
        range.collapse(true);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    };
    setTimeout(tick, 250);
  };

  // Hold the page still at the top while the cloud is on its own.
  useEffect(() => {
    if (!lenis) return;
    if (introDone) lenis.start();
    else lenis.stop();
  }, [lenis, introDone]);

  // Opening, about 4s in all:
  //  1. the cloud fades in alone in the middle of the screen, a bit bigger
  //  2. the greeting, then "Kareena!" letter by letter, softly un-blur in
  //  3. ta-da: the cloud gives a little shake and bursts into sparkles and rain
  //  4. it glides into its spot while the rest of the page fades in
  // Runs before paint so nothing flashes first.
  useLayoutEffect(() => {
    const el = cloud.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>(".intro-word");
    // Always open (and land) at the top, even after a reload mid-page.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (reduceMotion) {
      el.style.opacity = "1";
      words.forEach((w) => Object.assign(w.style, { opacity: "1", filter: "none", transform: "none" }));
      setIntroDone(true);
      onLandedRef.current?.();
      return;
    }
    // Centre the cloud itself (it doesn't fill its full-width row), and grow
    // it around its own middle. Measured on screen, so page zoom, fonts or
    // photos loading late can't throw it off: we keep correcting until it
    // glides home.
    const blobBox = () => (el.querySelector("[data-blob] svg") ?? el).getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const blob = blobBox();
    el.style.transformOrigin = `${((blob.left + blob.width / 2 - rect.left) / rect.width) * 100}% ${
      ((blob.top + blob.height / 2 - rect.top) / rect.height) * 100
    }%`;
    const centreOf = (b: DOMRect) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
    const screenCentre = () =>
      coverRef.current
        ? centreOf(coverRef.current.getBoundingClientRect())
        : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    // How much bigger the cloud opens than it lands: 1.4x, or less on phones,
    // where it has to fit the screen with some stripes showing either side.
    const shape = el.querySelector("[data-blob] svg path")?.getBoundingClientRect() ?? blob;
    const screenW = coverRef.current?.getBoundingClientRect().width ?? window.innerWidth;
    const big = Math.min(1.4, (screenW * 0.8) / shape.width);
    // How far on screen 1px of our own movement is (zoom can change it).
    const c0 = centreOf(blob);
    el.style.transform = "translate(100px, 100px)";
    const c1 = centreOf(blobBox());
    el.style.transform = "";
    const kx = (c1.x - c0.x) / 100 || 1;
    const ky = (c1.y - c0.y) / 100 || 1;
    const sc = screenCentre();
    let dx = (sc.x - c0.x) / kx;
    let dy = (sc.y - c0.y) / ky;
    let cancelled = false;
    let stopRain = () => {};
    let centring = true;
    const glide = [0.65, 0, 0.25, 1] as const;
    const recentre = () => {
      if (!centring || cancelled) return;
      const c = centreOf(blobBox());
      const target = screenCentre();
      const ex = target.x - c.x;
      const ey = target.y - c.y;
      if (Math.abs(ex) > 1.5 || Math.abs(ey) > 1.5) {
        dx += ex / kx;
        dy += ey / ky;
        animate(el, { x: dx, y: dy }, { duration: 0 });
      }
      requestAnimationFrame(recentre);
    };

    (async () => {
      await animate(el, { x: dx, y: dy, scale: big * 0.93, opacity: 0 }, { duration: 0 });
      // Tell the animator where the words start (matches hiddenWord below).
      await animate(".intro-word", { opacity: 0, filter: "blur(6px)", y: 8 }, { duration: 0 });
      requestAnimationFrame(recentre);
      await animate(el, { opacity: 1, scale: big }, { duration: 0.7, ease: "easeOut" });
      if (cancelled) return;
      await animate(
        ".intro-eyebrow",
        { opacity: 1, filter: "blur(0px)", y: 0 },
        { duration: 0.35, ease: "easeOut" },
      );
      if (cancelled) return;
      await animate(
        ".intro-letter",
        { opacity: 1, filter: "blur(0px)", y: 0 },
        { duration: 0.3, ease: "easeOut", delay: stagger(0.035) },
      );
      if (cancelled) return;
      // Ta-da!
      // The cloud sits in the middle of the screen now.
      sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
      stopRain = rainShower();
      await animate(
        el,
        { rotate: [0, -3.5, 3.5, -2.5, 2.5, -1, 0], scale: [big, big * 1.04, big] },
        { duration: 0.7, ease: "easeInOut" },
      );
      if (cancelled) return;
      centring = false;
      window.scrollTo(0, 0);
      setIntroDone(true); // the cover fades while the cloud moves
      await animate(el, { x: 0, y: 0, scale: 1 }, { delay: 0.15, duration: 1.3, ease: glide });
      if (!cancelled) onLandedRef.current?.();
    })();
    return () => {
      cancelled = true;
      stopRain();
    };
  }, [animate, cloud, reduceMotion]);

  return (
    <header className="relative mb-10 sm:mb-12">
      {/* Cover over the page (same striped background) while the cloud is alone */}
      <motion.div
        ref={coverRef}
        aria-hidden
        className="striped-bg pointer-events-none fixed inset-0 z-[90]"
        // Inline too, so the cover is solid from the very first paint even
        // before (or without) the stylesheet's newer classes.
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 90,
          pointerEvents: "none",
          // Same stripes as the page (it sits in the hero's zoom, so 48px here
          // matches the page's wider stripes on big screens).
          ["--stripe-w" as string]: "48px",
          background: "repeating-linear-gradient(90deg, #b8d4ea 0px, #a8c8e2 calc(var(--stripe-w) / 2), #b8d4ea var(--stripe-w), #f7f2e8 var(--stripe-w), #efe9dc calc(var(--stripe-w) * 1.5), #f7f2e8 calc(var(--stripe-w) * 2))",
        }}
        initial={{ opacity: 1 }}
        animate={{ opacity: introDone ? 0 : 1 }}
        transition={{ delay: 0.3, duration: 1.1, ease: "easeInOut" }}
      />
      <div className="relative mx-auto w-full max-w-4xl px-1 pt-2">
        <div className="hero-matched-row grid items-stretch gap-6 md:grid-cols-[0.95fr_1.05fr] md:gap-8 lg:gap-10">
          <div className="flex items-center justify-center md:justify-start">
            <motion.div
              ref={cloud}
              className="relative z-[100] w-full"
              style={{ opacity: 0, position: "relative", zIndex: 100, ...CLOUD_TEXT }}
            >
              <div>
              <WashiTape
                variant="white"
                className="absolute -top-3 left-1/2 z-30 w-[4.5rem] -translate-x-1/2"
                rotation={6}
              />
              <div data-blob>
              <PinkBlob size="hero-xxl">
                <span
                  className={`intro-word intro-eyebrow whitespace-nowrap font-hand text-[var(--color-ink)]/90 ${eyebrowSize(eyebrow)}`}
                  style={hiddenWord}
                >
                  {eyebrow}
                </span>
                <span
                  className="relative -left-[0.22em] max-w-full whitespace-nowrap font-display text-4xl font-bold leading-none tracking-tight text-[var(--color-ink)] sm:text-5xl md:text-6xl lg:text-7xl"
                  aria-label={headline}
                >
                  {Array.from(headline).map((ch, i) => (
                    <span
                      key={i}
                      aria-hidden
                      className="intro-word intro-letter inline-block"
                      style={hiddenWord}
                    >
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  ))}
                </span>
              </PinkBlob>
              </div>
              </div>
            </motion.div>
          </div>

          <div className="flex min-h-[13rem] items-stretch justify-center gap-2.5 sm:min-h-[14rem] sm:gap-3 md:min-h-0 md:justify-end">
            <PhotoPolaroid
              src={images.heroLaughing}
              alt="Kareena laughing"
              rotation={-4}
              className="z-10 w-[44%] max-w-[12rem] md:h-full md:max-h-none md:w-[47%] md:max-w-[11.5rem] lg:max-w-[13.5rem]"
              tapeVariant="pink-stripe"
              priority
              aspect="portrait"
              imageScale={0.92}
              objectPosition="center 40%"
              matchRowHeight
            />
            <PhotoPolaroid
              src={images.heroOutdoor}
              alt="Kareena outdoors at Rutgers"
              rotation={5}
              className="w-[44%] max-w-[12rem] md:h-full md:max-h-none md:w-[47%] md:max-w-[11.5rem] lg:max-w-[13.5rem]"
              tapeVariant="white"
              priority
              aspect="portrait"
              imageScale={1.78}
              objectPosition="center 44%"
              matchRowHeight
            />
          </div>
        </div>

        <motion.div
          className="relative mx-auto mt-9 w-full max-w-2xl sm:mt-10"
          initial={{ opacity: 0, y: 16, rotate: -0.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          <WashiTape
            variant="pink-stripe"
            className="absolute -top-3 left-10 z-20 w-[4.5rem]"
            rotation={-5}
          />
          <WashiTape
            variant="white"
            className="absolute -top-3 right-10 z-20 w-14"
            rotation={4}
          />
          <div className="matte-paper border-soft relative bg-[var(--color-note-white)] px-6 py-5 text-center shadow-paper-sm sm:px-8 sm:py-6">
            <div className="pointer-events-none absolute inset-2 rounded-[calc(var(--radius-soft)-4px)] border border-dashed border-[var(--color-border-soft)]" />
            <p className="relative font-display text-lg font-bold text-[var(--color-ink)] sm:text-xl">
              {tagline}
            </p>
            <p
              className="relative mt-3 cursor-text font-hand text-base leading-relaxed text-[var(--color-ink)] sm:text-lg"
              onClick={() => typeRef.current?.focus()}
            >
              {/* A non-breaking space: a plain one collapses next to the empty
                  typing spot, and the caret then jumps one space back. */}
              {subline}{"\u00a0"}
              {/* Visitors can type after the line; it's just for fun and resets on reload. */}
              <span
                ref={typeRef}
                role="textbox"
                aria-label="Type anything"
                contentEditable="plaintext-only"
                suppressContentEditableWarning
                spellCheck={false}
                className="type-along"
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.preventDefault();
                }}
                onInput={(e) => {
                  // Only react to a new rude word or compliment, not to ones already answered.
                  const text = typedText(e.currentTarget);
                  const rude = text.match(RUDE)?.length ?? 0;
                  const nice = text.match(COMPLIMENT)?.length ?? 0;
                  if (rude > rudeSeen.current) comeback("rude");
                  else if (nice > complimentSeen.current) comeback("thanks");
                  rudeSeen.current = rude;
                  complimentSeen.current = nice;
                }}
              />
            </p>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
