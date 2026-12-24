"use client";

import { Fragment, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useDragControls, useMotionValue, useReducedMotion } from "framer-motion";
import { FeatureComments } from "@/components/sections/FeatureComments";
import { demos, type DemoId } from "@/components/sections/GeekDemos";
import { FlipStory } from "@/components/scrapbook/FlipStory";
import type { StoryPart } from "@/lib/stories";

type FeatureNote = {
  brand: string;
  platform?: string;
  title: string;
  body: string;
  /** The longer version, on the back of the card: double-tap to flip it. */
  details?: StoryPart[];
  /** The little working version of it shown on the card (see GeekDemos). */
  demo: DemoId;
  /** Columns out of 12 on big screens. 7 and up puts the demo beside the words. */
  span: 4 | 5 | 6 | 7 | 12;
  /** Full row on tablets, so no card is left alone beside a gap. */
  tabletRow?: boolean;
};

const rethinkFeatures: FeatureNote[] = [
  {
    brand: "Apple",
    platform: "macOS",
    title: "Keep the emoji picker open",
    demo: "emoji",
    span: 4,
    body: "I want to add a few emojis without reopening the picker after every click. A tiny change that would make typing more effortless - the WhatsApp desktop keyboard enabled this a while ago!",
  },
  {
    brand: "Gmail",
    title: "Rename an attachment, not the original",
    demo: "attachment",
    span: 4,
    body: "Imagine if you could rename an attachment in Gmail as you're sending it. This way, I can store a file as Kareena Resume Nov'26 for my reference, but I would send it as Doda_Kareena_Resume.",
  },
  {
    brand: "LinkedIn",
    title: "Let the most relevant experience come first",
    demo: "pinRole",
    span: 4,
    tabletRow: true,
    body: "Sometimes the experience I want to highlight isn’t my latest one. Let me pin it, while keeping the dates visible for context. (Or maybe that’s what the Featured section is for 👀)",
  },
];

const loveFeatures: FeatureNote[] = [
  {
    brand: "ChatGPT & Claude",
    title: "Scheduled tasks",
    demo: "scheduled",
    span: 7,
    body: "Checking websites for job apps or shopping links is so much easier now. The prompt is editable, so you can add any specifics you want - I asked it to include or exclude certain companies from my watch list based on other news and alerts. Results get paused if you don't view them for about a week, and I love that it lives in its own tab on the main dashboard.",
  },
  {
    brand: "LinkedIn",
    title: "New “Present” tag in Experiences",
    demo: "present",
    span: 5,
    tabletRow: true,
    body: "LinkedIn has just added a Present tag to highlight current experiences and I can't lie, I love this highlighting!",
  },
  {
    brand: "CLI tools",
    platform: "Terminal",
    title: "CLI tools feel more like text boxes",
    demo: "terminal",
    span: 4,
    body: "More and more CLI tools handle mouse clicks themselves, so I can just click where I want to edit. This is perfect because I hated holding Option to move my cursor. SO SO HAPPY that this works now!",
  },
  {
    brand: "WhatsApp",
    title: "Call selected people from a group",
    demo: "groupCall",
    span: 4,
    body: "Start a group call with only the people you pick—so friends who are napping don’t get woken up : )",
  },
  {
    brand: "Apple",
    title: "Motion cues",
    demo: "motionCues",
    span: 4,
    body: "Not sure if it’s placebo or science (if Apple shipped it, I’m guessing science 👀), but it definitely works on my roommate and me.",
  },
  {
    brand: "Spotify",
    platform: "Desktop",
    title: "Sleep timer, finally on desktop",
    demo: "sleepTimer",
    span: 5,
    body: "The sleep timer finally made it to the desktop app. Small, but I've been waiting for this one for a while.",
  },
  {
    brand: "ChatGPT",
    title: "Edit the response right where it is",
    demo: "editInPlace",
    span: 7,
    body: "I love editing my emails directly in the response box ChatGPT generates. No copying it somewhere else just to tweak a line - I can fix it right there and send it off!",
  },
];

// Tech I've actually used — brand = product/tool, platform = category (e.g. "AI tool").
const triedTech: FeatureNote[] = [
  {
    brand: "Hugging Face",
    platform: "smolagents",
    title: "Built a little quotes agent with smolagents",
    demo: "agent",
    span: 6,
    body: `I wanted to try out the Hugging Face libraries, so I decided to make an agent using their environment. I had to set up Ollama (to stay on the free version) and a Gradio UI, and made a simple agent that generates quotes related to a word.

The goal was really just to connect all the components and see how things would work together. Along the way I learned about the final_answer tool, which I didn't think would be a separate thing, and about Langfuse and telemetry for observability.

It was a quick setup and fun to play around with - I could see the whole back-and-forth between the tool calls, the LLM and the agent!`,
  },
  {
    brand: "ElevenLabs",
    platform: "Voice assistant",
    title: "Asked it to set up calendar reminders",
    demo: "voice",
    span: 6,
    body: `Setup was quick, though it did need Google Drive access. I asked it to set up reminders on my calendar and it did exactly that.

I honestly tried this because I heard of WisprFlow (my friend works there!!) and I wanted to compare Wispr and ElevenLabs. The voice assistant for ElevenLabs itself was a little shaky and flimsy, though, and it took a while to prompt it. I know voice recognition is terribly hard, so there’s grace there - looking forward to seeing how it improves!!`,
  },
  {
    brand: "Supabase",
    platform: "Database",
    title: "The backend behind this website's chat feature",
    demo: "paused",
    span: 6,
    body: `I've set up the backend for this project using Supabase to store viewer comments. The set-up was pretty quick, I created a new project and the necessary table I wanted.

However, the free plan pauses your project if it doesn’t get any activity for 7 days. My website doesn’t get that much traction yet, so my account keeps going inactive and I have to go reactivate it and add a new response afterwards.
Overall a pretty good tool! I haven’t gotten into the more complicated use cases yet, but so far so good.`,
  },
  {
    brand: "Spotify Labs",
    platform: "Kit",
    title: "Asked Kit for a getting-ready playlist",
    demo: "playlist",
    span: 6,
    body: `My prompt was pretty simple: make me a getting-ready playlist I can sing along to (I should already have one, but I’m too lazy to make it). I asked for it to be pop-focused, with some Ariana and Tate and a bunch of classics thrown in.

It made a 20-song playlist that was pretty spot on - some Beyoncé and Rihanna in there, the rest pop with Tate and Ariana. Then it asked whether I wanted any Bollywood in it or wanted to keep it English. Honestly a very bang-on question - I listen to a lot of Bollywood and my prompt didn’t say either way. It asked exactly what I was already thinking about, so big plus there.

Next, I asked it to stretch the playlist to 50 songs, and it extended it pretty well, leaning more into pop.

That’s all I’ve tried so far - pretty good as of yet! I’m going to actually play the playlist soon and see how it holds up, and maybe give it more complicated tasks around my listening.`,
  },
];

// Tech I've read/learned about but haven't necessarily used yet.
const learnedTech: FeatureNote[] = [
  {
    brand: "Hugging Face",
    platform: "Agents Course, passed Dec 2026",
    title: "From the basics to my own question-answering agent",
    demo: "whoDoesWhat",
    span: 12,
    body: `I learned how AI agents work: how a model reads and picks its words, how to give it tools, and how it works through a question step by step.

I also learned the difference between Hugging Face, Ollama and LangGraph. They do different jobs, so you can use them together!`,
    details: [
      {
        label: "What the course covers",
        text: "The basics first (attention, embeddings, softmax), then agents: giving a model tools, letting it decide its next step, and checking what it did.",
      },
      {
        label: "Hugging Face, Ollama or LangGraph?",
        text: `Hugging Face is where you find open models, datasets and libraries like smolagents.
Ollama runs a model on your own laptop.
LangGraph maps out an agent's steps, so you control what happens next.`,
      },
      {
        label: "My final project",
        text: "I built an agent that answers questions from GAIA, a benchmark for AI assistants. It searches the web, opens files, looks at images and even works out chess moves, all on my laptop with smolagents and Ollama. It passed!",
      },
    ],
  },
];

type TabId = "features" | "tried" | "learned";

const tabs: { id: TabId; label: string; heading: string }[] = [
  { id: "tried", label: "Tech I've tried", heading: "Tech I've tried recently" },
  { id: "learned", label: "Tech I've learned about", heading: "Tech I've learned about recently" },
  { id: "features", label: "Feature obsession", heading: "Features I've noticed!" },
];

const ease = [0.22, 1, 0.36, 1] as const;

const spans: Record<FeatureNote["span"], string> = {
  4: "lg:col-span-4",
  5: "lg:col-span-5",
  6: "lg:col-span-6",
  7: "md:col-span-2 lg:col-span-7",
  12: "md:col-span-2 lg:col-span-12",
};

const pins = ["#d9486f", "#f0b429", "#4f8fc0"];
const tilts = [-0.7, 0.5, -0.3, 0.8, -0.5];

/** Newest-moved card sits on top of the others. */
let topCard = 1;

function BoardCard({
  note,
  index,
  board,
  section,
}: {
  note: FeatureNote;
  index: number;
  board: RefObject<HTMLDivElement | null>;
  /** Set when the card has to stay within its own section of the board. */
  section?: RefObject<HTMLElement | null>;
}) {
  const drag = useDragControls();
  const reduceMotion = useReducedMotion();
  const card = useRef<HTMLLIElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [z, setZ] = useState(1);
  const Demo = demos[note.demo];
  const pin = pins[index % pins.length];
  const wide = note.span === 7 || note.span === 12;
  // Big cards tilt less, so their corners don't bump into each other.
  const tilt = reduceMotion ? 0 : tilts[index % tilts.length] * (note.span > 5 ? 0.5 : 1);

  // Held inside its area while you drag: across the whole board sideways, but
  // only its own section up and down, so it never crosses the dividing line.
  // (Not framer's dragConstraints: those shift the cards whenever the window
  // resizes, e.g. a phone's address bar.)
  const keepInside = () => {
    const c = card.current?.getBoundingClientRect();
    const b = board.current?.getBoundingClientRect();
    const own = section?.current?.getBoundingClientRect();
    if (!c || !b) return;
    // 36px of slack stays clear of the line, which sits 56px from each section.
    const top = own ? own.top - 36 : b.top + 24;
    const bottom = own ? own.bottom + 36 : b.bottom - 8;
    const dx = Math.max(b.left + 8 - c.left, 0) + Math.min(b.right - 8 - c.right, 0);
    const dy = Math.max(top - c.top, 0) + Math.min(bottom - c.bottom, 0);
    if (dx) x.set(x.get() + dx);
    if (dy) y.set(y.get() + dy);
  };

  const content = (
    <div className={`flex h-full flex-col ${
        wide ? "md:grid md:grid-cols-2" : note.tabletRow ? "md:max-lg:grid md:max-lg:grid-cols-2" : ""
      }`}
    >
      {/* Same height for every demo in a row, whatever the text length.
          Quick taps on a demo are for the demo, so they never flip the card. */}
      <div
        className={`grid shrink-0 ${note.span === 6 ? "min-h-[280px]" : "min-h-[260px]"}`}
        data-no-flip
      >
        <Demo />
      </div>
      <div className={`px-3 pt-5 sm:px-4 ${note.details ? "pb-10" : "pb-4"}`}>
        {/* The app name leads the heading, so you spot it first. */}
        <h4 className="font-display text-xl font-bold leading-tight tracking-tight text-[var(--color-ink)] sm:text-2xl">
          <span className="mb-1 block text-[var(--color-rose-ink)]">
            {note.brand}
            {note.platform && <span className="text-[16px] font-semibold tracking-normal"> · {note.platform}</span>}
          </span>
          {note.title}
        </h4>
        <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-[var(--color-muted)]">
          {note.body}
        </p>
      </div>
    </div>
  );

  return (
    <motion.li
      ref={card}
      drag
      dragControls={drag}
      dragListener={false}
      dragMomentum={false}
      onDrag={keepInside}
      onDragEnd={keepInside}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, rotate: tilt }}
      whileHover={{ rotate: 0 }}
      transition={{ duration: 0.4, ease, delay: Math.min(index * 0.04, 0.25), rotate: { duration: 0.3 } }}
      style={{ x, y, zIndex: z }}
      className={`relative min-w-0 rounded-[1.75rem] bg-[#fffdfb] p-3 shadow-[0_1px_1px_rgba(90,35,60,.12),0_18px_36px_-14px_rgba(90,35,60,.38)] ${spans[note.span]} ${
        note.tabletRow ? "md:max-lg:col-span-2" : ""
      }`}
    >
      {/* The pin: grab it to move the card around the board. */}
      <span
        aria-hidden
        title="Drag me"
        onMouseDown={(e) => e.preventDefault()} // don't select text while dragging
        onPointerDown={(e) => {
          setZ(++topCard);
          drag.start(e);
        }}
        className="absolute -top-5 left-1/2 z-10 grid size-11 -translate-x-1/2 touch-none place-items-center !cursor-grab active:!cursor-grabbing"
      >
        <span
          className="size-6 rounded-full shadow-[0_5px_6px_-1px_rgba(70,20,45,.45)]"
          style={{ background: `radial-gradient(circle at 35% 30%, #fff 0 8%, ${pin} 34%, color-mix(in srgb, ${pin} 72%, #3a1022) 100%)` }}
        />
      </span>

      {note.details ? (
        <FlipStory parts={note.details} title={note.title} subtitle={[note.brand, note.platform].filter(Boolean).join(" ")}>
          {content}
        </FlipStory>
      ) : (
        content
      )}
    </motion.li>
  );
}

function CardGrid({
  label,
  hintAfter,
  notes,
  board,
}: {
  label?: string;
  /** Show the "grab a pin" hint under this many cards (the first row). */
  hintAfter?: number;
  notes: FeatureNote[];
  board: RefObject<HTMLDivElement | null>;
}) {
  const section = useRef<HTMLElement>(null);
  return (
    <section ref={section}>
      {label && (
        <h3 className="mb-8 font-display text-3xl font-bold italic leading-tight tracking-tight text-black sm:text-4xl">
          {label}
        </h3>
      )}
      <ul className="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-12">
        {notes.map((note, i) => (
          <Fragment key={note.title}>
            <BoardCard note={note} index={i} board={board} section={label ? section : undefined} />
            {i + 1 === hintAfter && (
              <li className="col-span-full text-center text-[15px]">(Grab a pin to move the cards around)</li>
            )}
          </Fragment>
        ))}
      </ul>
    </section>
  );
}

export function GeekOutSection() {
  const [active, setActive] = useState<TabId>(tabs[0].id);
  const board = useRef<HTMLDivElement>(null);
  const tab = tabs.find((t) => t.id === active)!;

  return (
    <div ref={board} className="soft-board px-4 pb-10 pt-5 text-[var(--color-ink)] sm:px-8 sm:pb-14 sm:pt-8 lg:px-12">
      <div
        role="tablist"
        aria-label="Geek Out sections"
        className="flex w-full flex-col rounded-[1.6rem] bg-white/55 p-1.5 sm:w-fit sm:flex-row sm:rounded-full"
      >
        {tabs.map((t) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(t.id)}
              className={`relative rounded-full px-5 py-2.5 text-[16px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-rose-ink)] ${
                selected ? "text-white" : "text-[var(--color-ink)] hover:bg-white/60"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="geek-tab"
                  aria-hidden
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[var(--color-rose-ink)]"
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          role="tabpanel"
          aria-label={tab.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease }}
        >
          <header className="mb-12 mt-8 text-center lg:mt-10">
            <h2 className="text-balance font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
              {tab.heading}
            </h2>
          </header>

          {active === "features" ? (
            <div className="space-y-14">
              <CardGrid
                label="I’d rethink"
                hintAfter={3}
                notes={rethinkFeatures}
                board={board}
              />
              <hr className="h-1 rounded-full border-0 bg-[var(--color-rose-ink)]/45" />
              <CardGrid
                label="Currently loving"
                notes={loveFeatures}
                board={board}
              />
              {/* Comments are about the features, so they only show on this tab. */}
              <FeatureComments />
            </div>
          ) : (
            <CardGrid
              notes={active === "tried" ? triedTech : learnedTech}
              hintAfter={active === "tried" ? 2 : 1}
              board={board}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
