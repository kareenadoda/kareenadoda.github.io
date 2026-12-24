"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WidePanel } from "@/components/sections/WidePanel";
import type {
  HandwrittenNotes as HandwrittenNotesData,
  PageVideo,
  RecruiterPage,
} from "@/lib/recruiter-pages";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-rose-ink)]";

/**
 * Recruiter-only tab, on a full-width sheet like the other sections. Each kind
 * of content has its own shape: the intro reads like a letter, skills are
 * picked one at a time, the reasons share one white sheet, and what Kareena has learned
 * is a list that opens when clicked.
 */
export function CompanySection({ page }: { page: RecruiterPage }) {
  const intro = page.intro ?? `A little page just for the ${page.company} team. Thanks for stopping by!`;
  const spotlight = page.spotlight && <Spotlight {...page.spotlight} />;

  // With no card in between, these two need a line to tell them apart.
  const learnedFollowsSkills =
    page.skills.length > 0 && !page.fit?.length && (!page.spotlight || !!page.spotlightFirst);

  return (
    <WidePanel color="#c9dff5">
      {/* A step smaller than the other tabs' headings: company names run long. */}
      <h2 className="font-display text-[32px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
        Kareena at {page.company}
      </h2>
      {page.video && page.videoFirst && (
        <div className="mt-8 sm:mt-10">
          <Video video={page.video} />
        </div>
      )}
      <div className={`${page.video && page.videoFirst ? "mt-10 sm:mt-12" : "mt-6"} space-y-4 text-[18px] leading-relaxed sm:text-[20px]`}>
        {/* A blank line in the intro starts a new paragraph */}
        {intro.split(/\n\s*\n/).map((para) => (
          <p key={para}>
            <Rich text={para} />
          </p>
        ))}
      </div>

      <div className="mt-12 space-y-14 sm:mt-14 sm:space-y-16">
        {page.video && !page.videoFirst && <Video video={page.video} />}
        {page.spotlightFirst && spotlight}
        {page.skills.length > 0 && (
          <Skills title={page.skillsTitle ?? "Skills I'd bring"} skills={page.skills} />
        )}
        {!page.spotlightFirst && spotlight}
        {page.fit && page.fit.length > 0 && (
          <Reasons title={`Why I'd be a good fit at ${page.company}`} items={page.fit} />
        )}
        {page.learned.length > 0 && (
          <Learned
            title={page.learnedTitle ?? `What I've learned about ${page.company}`}
            items={page.learned}
            divided={learnedFollowsSkills}
          />
        )}
        {page.extraNotes
          ?.filter((note) => note.items.length > 0)
          .map((note) => <Reasons key={note.title} title={note.title} items={note.items} />)}
      </div>
    </WidePanel>
  );
}

/** Page text, with **double asterisks** for bold and _underscores_ for italics. */
function Rich({ text }: { text: string }) {
  // Underscores inside a word (like snake_case) are left alone.
  return text.split(/(\*\*.+?\*\*|(?<!\w)_.+?_(?!\w))/).map((part, i) => {
    if (i % 2 === 0) return part;
    return part.startsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <em key={i}>{part.slice(1, -1)}</em>
    );
  });
}

function BlockTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="max-w-[28ch] text-balance font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
      {children}
    </h3>
  );
}

function Video({ video }: { video: PageVideo }) {
  return (
    <figure className="grid items-center gap-x-8 rounded-[2rem] bg-[#fffdfb] p-3 shadow-[0_18px_36px_-16px_rgba(35,60,90,.4)] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <video
        src={video.src}
        poster={video.poster}
        aria-label={video.title}
        controls
        playsInline
        preload="metadata"
        className="max-h-[70vh] w-full rounded-[1.4rem]"
      />
      <figcaption className="px-3 pb-3 pt-4 lg:py-6 lg:pr-8">
        <p className="text-balance font-display text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{video.title}</p>
        {video.caption && (
          <p className="mt-3 text-[18px] leading-relaxed text-[var(--color-muted)]">{video.caption}</p>
        )}
      </figcaption>
    </figure>
  );
}

/** One story worth stopping for, so it gets the darkest block on the page. */
function Spotlight({ title, body }: { title: string; body: string }) {
  return (
    <section className="grid gap-x-12 gap-y-5 rounded-[2rem] bg-[#1f3a5f] p-6 text-white sm:p-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <BlockTitle>{title}</BlockTitle>
      <p className="max-w-[65ch] text-[18px] leading-relaxed">
        <Rich text={body} />
      </p>
    </section>
  );
}

/** Card colours, borrowed from the other tabs and used in turn. */
const skillColors = ["#fff6d6", "#cdebd5", "#f9d3de", "#fde0cc"];

/** Pick a skill; its story shows on the card, one at a time. */
function Skills({ title, skills }: { title: string; skills: RecruiterPage["skills"] }) {
  const [active, setActive] = useState(0);
  return (
    <section>
      <BlockTitle>
        <em>{title}</em>
      </BlockTitle>
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
        <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1.5">
          {skills.map((s, i) => (
            <li key={s.skill}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className={`w-full rounded-[1.1rem] px-4 py-2.5 text-left font-display text-[16px] font-bold leading-snug transition-colors lg:px-5 lg:py-3.5 lg:text-[20px] ${focusRing} ${
                  i === active ? "bg-[var(--color-ink)] text-white" : "bg-white/45 hover:bg-white/75 lg:bg-transparent lg:hover:bg-white/45"
                }`}
              >
                {s.skill}
              </button>
            </li>
          ))}
        </ul>
        {/* The cards share one grid cell, so it's always as tall as the longest
            story and the page never jumps when switching. */}
        <div className="grid">
          {skills.map((s, i) => (
            <article
              key={s.skill}
              style={{ backgroundColor: skillColors[i % skillColors.length] }}
              className={`col-start-1 row-start-1 flex flex-col rounded-[2rem] p-6 lg:justify-center shadow-[0_18px_36px_-16px_rgba(35,60,90,.4)] transition-[opacity,visibility] duration-200 sm:p-10 ${
                i === active ? "" : "invisible opacity-0"
              }`}
            >
              <h4 className="text-balance font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                {s.skill}
              </h4>
              <p className="mt-2 text-[15px] font-semibold">
                {/* "on a side project" keeps its own preposition; otherwise "learned at …" */}
                {/^(on|in|at|from|during) /.test(s.learnedAt)
                  ? `learned ${s.learnedAt}`
                  : `learned at ${s.learnedAt}`}
              </p>
              <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed sm:text-[20px]">
                <Rich text={s.howItApplies} />
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Short arguments side by side on one white sheet. */
function Reasons({ title, items }: { title: string; items: { title: string; body: string }[] }) {
  const columns =
    items.length === 1 ? "" : items.length % 3 === 0 ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2";
  return (
    <section className="rounded-[2rem] bg-[#fffdfb] p-6 shadow-[0_18px_36px_-16px_rgba(35,60,90,.4)] sm:p-10">
      <BlockTitle>
        <em>{title}</em>
      </BlockTitle>
      <ul className={`mt-7 grid gap-x-12 gap-y-8 ${columns}`}>
        {items.map((item) => (
          <li key={item.title}>
            <h4 className="text-balance font-display text-xl font-bold leading-snug text-[var(--color-rose-ink)]">
              {item.title}
            </h4>
            <p className="mt-2 max-w-[68ch] text-[17px] leading-relaxed text-[var(--color-muted)]">
              <Rich text={item.body} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One line per thing learned, like the project list. All start closed. */
function Learned({
  title,
  items,
  divided,
}: {
  title: string;
  items: RecruiterPage["learned"];
  divided: boolean;
}) {
  return (
    <section className={divided ? "border-t-[3px] border-[var(--color-ink)] pt-14 sm:pt-16" : ""}>
      <BlockTitle>
        <em>{title}</em>
      </BlockTitle>
      <ul className="mt-6 border-b-2 border-[var(--color-ink)]/15">
        {items.map((item) => (
          <LearnedRow key={item.title} item={item} />
        ))}
      </ul>
    </section>
  );
}

function LearnedRow({ item }: { item: RecruiterPage["learned"][number] }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <li className="border-t-2 border-[var(--color-ink)]/15">
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen(!open)}
          className={`-mx-2 flex w-[calc(100%+1rem)] items-baseline justify-between gap-5 rounded-2xl px-2 py-5 text-left transition-colors hover:bg-white/35 ${focusRing}`}
        >
          <span className="font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl">{item.title}</span>
          <span aria-hidden className={`text-2xl leading-none transition-transform ${open ? "rotate-45" : ""}`}>
            +
          </span>
        </button>
      </h4>
      <div id={bodyId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pb-7">
                <p className="text-[18px] leading-relaxed">
                  <Rich text={item.body} />
                </p>
                {item.notes && <HandwrittenNotes notes={item.notes} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** A button that reveals the handwritten notes, flipped through one page at a time. */
function HandwrittenNotes({ notes }: { notes: HandwrittenNotesData }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const notesId = useId();
  const count = notes.pages.length;
  const flip = (by: number) => setShown((shown + by + count) % count);
  const arrow = `grid size-12 place-items-center rounded-full bg-[var(--color-ink)] text-white transition-transform hover:scale-110 ${focusRing}`;

  return (
    <div className="mt-6">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={notesId}
        onClick={() => setOpen(!open)}
        className={`rounded-full bg-[var(--color-ink)] px-6 py-3 text-[17px] font-bold text-white transition-transform hover:scale-[1.03] ${focusRing}`}
      >
        {open ? "Hide my handwritten notes" : "Do you wanna see my handwritten notes?"}
      </button>
      <div id={notesId}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <p className="pt-6 text-[18px] font-bold leading-relaxed">{notes.title}</p>
              {count > 1 && (
                <div className="mt-4 flex items-center justify-center gap-5 py-1">
                  <button type="button" aria-label="Previous page" onClick={() => flip(-1)} className={arrow}>
                    <Chevron d="M15 5l-7 7 7 7" />
                  </button>
                  <p aria-live="polite" className="min-w-[7rem] text-center text-[17px] font-semibold tabular-nums">
                    Page {shown + 1} of {count}
                  </p>
                  <button type="button" aria-label="Next page" onClick={() => flip(1)} className={arrow}>
                    <Chevron d="M9 5l7 7-7 7" />
                  </button>
                </div>
              )}
              {/* All pages share one grid cell, so flipping is instant and nothing jumps. */}
              <div className="mt-4 grid place-items-center">
                {notes.pages.map((src, i) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`col-start-1 row-start-1 overflow-hidden rounded-[1.4rem] bg-white transition-[opacity,visibility] duration-200 ${focusRing} ${
                      i === shown ? "" : "invisible opacity-0"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Handwritten notes, page ${i + 1} of ${count}`}
                      className="h-auto max-h-[78svh] w-auto max-w-full"
                    />
                  </a>
                ))}
              </div>
              <p className="mt-3 text-center text-[15px] text-[var(--color-muted)]">Tap the page to open it full size</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
