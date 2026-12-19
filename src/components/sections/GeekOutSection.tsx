"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FeatureBoard, type FeatureNote } from "@/components/sections/FeatureBoard";
import { FeatureComments } from "@/components/sections/FeatureComments";
import { TechCards } from "@/components/sections/TechCards";
import { learnedTech, triedTech } from "@/lib/tech";

const rethinkFeatures: FeatureNote[] = [
  {
    brand: "Apple",
    platform: "macOS",
    title: "Keep the emoji picker open",
    body: "I want to add a few emojis without reopening the picker after every click. A tiny change that would make typing more effortless - the WhatsApp desktop keyboard enabled this a while ago!",
  },
  {
    brand: "Gmail",
    title: "Rename an attachment, not the original",
    body: "Imagine if you could rename an attachment in Gmail as you're sending it. This way, I can store a file as Kareena Resume Nov'26 for my reference, but I would send it as Doda_Kareena_Resume.",
  },
  {
    brand: "LinkedIn",
    title: "Let the most relevant experience come first",
    body: "Sometimes the experience I want to highlight isn’t my latest one. Let me pin it, while keeping the dates visible for context. (Or maybe that’s what the Featured section is for 👀)",
  },
];

const loveFeatures: FeatureNote[] = [
  {
    brand: "ChatGPT & Claude",
    title: "Scheduled tasks",
    body: "Checking websites for job apps or shopping links is so much easier now. The prompt is editable, so you can add any specifics you want - I asked it to include or exclude certain companies from my watch list based on other news and alerts. Results get paused if you don't view them for about a week, and I love that it lives in its own tab on the main dashboard.",
  },
  {
    brand: "LinkedIn",
    title: "New “Present” tag in Experiences",
    body: "LinkedIn has just added a Present tag to highlight current experiences and I can't lie, I love this highlighting!",
  },
  {
    brand: "CLI tools",
    platform: "Terminal",
    title: "CLI tools feel more like text boxes",
    body: "More and more CLI tools handle mouse clicks themselves, so I can just click where I want to edit. This is perfect because I hated holding Option to move my cursor. SO SO HAPPY that this works now!",
  },
  {
    brand: "WhatsApp",
    title: "Call selected people from a group",
    body: "Start a group call with only the people you pick—so friends who are napping don’t get woken up : )",
  },
  {
    brand: "Apple",
    title: "Motion cues",
    body: "Not sure if it’s placebo or science (if Apple shipped it, I’m guessing science 👀), but it definitely works on my roommate and me.",
  },
  {
    brand: "Spotify",
    platform: "Desktop",
    title: "Sleep timer, finally on desktop",
    body: "The sleep timer finally made it to the desktop app. Small, but I've been waiting for this one for a while.",
  },
  {
    brand: "ChatGPT",
    title: "Edit the response right where it is",
    body: "I love editing my emails directly in the response box ChatGPT generates. No copying it somewhere else just to tweak a line - I can fix it right there and send it off!",
  },
];

type TabId = "tried" | "learned" | "features";

const tabs: {
  id: TabId;
  label: string;
  heading: string;
  blurb: string;
}[] = [
  {
    id: "tried",
    label: "Tech I've tried",
    heading: "Tech I've tried recently",
    blurb:
      "My thoughts on some of the tools I've tried with basic implementation. I haven't fully compared things with other alternatives so it wouldn't be fair to be too critical.",
  },
  {
    id: "learned",
    label: "Tech I've learned about",
    heading: "Tech I've learned about recently",
    blurb: "Things I’ve been reading up on and can’t stop thinking about.",
  },
  {
    id: "features",
    label: "Feature obsession",
    heading: "Features I've noticed!",
    blurb:
      "Little product details I love - and a few I’d rethink. Tell me your thoughts in the comments below :D",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function TabContent({ tab }: { tab: TabId }) {
  if (tab === "features") {
    return (
      <FeatureBoard
        groups={[
          { label: "I’d rethink", color: "pink", notes: rethinkFeatures },
          { label: "Currently loving", color: "yellow", notes: loveFeatures },
        ]}
      />
    );
  }
  return <TechCards entries={tab === "tried" ? triedTech : learnedTech} />;
}

export function GeekOutSection() {
  const [active, setActive] = useState<TabId>("tried");
  const tab = tabs.find((t) => t.id === active)!;

  return (
    <div className="px-1 py-4 sm:px-6 sm:py-8">
      <div
        role="tablist"
        aria-label="Geek Out sections"
        className="mb-8 flex flex-wrap gap-2"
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
              className={`rounded-[var(--radius-pill)] px-4 py-2 text-sm font-bold transition-colors ${
                selected
                  ? "bg-[var(--color-rose-ink)] text-white"
                  : "bg-[var(--color-note-pink)]/60 text-[var(--color-rose-ink)] hover:bg-[var(--color-note-pink)]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          role="tabpanel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease }}
        >
          <header className="mb-10">
            <h2 className="font-display text-4xl font-bold leading-tight tracking-tight text-[var(--color-ink)] sm:text-5xl">
              {tab.heading}
            </h2>
            <p className="mt-3 leading-relaxed text-[var(--color-muted)]/85">
              {tab.blurb}
            </p>
          </header>

          <TabContent tab={active} />
        </motion.div>
      </AnimatePresence>

      {/* Comments are about the features, so they only show on that tab. */}
      {active === "features" && (
        <div className="mt-10">
          <FeatureComments />
        </div>
      )}
    </div>
  );
}
