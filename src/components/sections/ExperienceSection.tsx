"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { experiences, type ExperienceEntry } from "@/lib/profile";
import { FlipStory } from "@/components/scrapbook/FlipStory";
import { PanelHeading, WidePanel } from "@/components/sections/WidePanel";
import { stories } from "@/lib/stories";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-rose-ink)]";

/** Every photo keeps its own shape, so nobody is ever cropped out. */
function Photos({ photos }: { photos: NonNullable<ExperienceEntry["gallery"]> }) {
  const [shown, setShown] = useState(0);
  const photo = photos[shown];
  // A quick tap between photos isn't a double-tap for the story.
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div>
      <Image
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        width={photo.size[0]}
        height={photo.size[1]}
        className="mx-auto h-auto max-h-[min(38rem,72svh)] w-auto max-w-full rounded-[1.4rem]"
      />
      <p className="mt-2.5 text-center text-[15px] text-[var(--color-muted)]">{photo.alt}</p>
      {photos.length > 1 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2.5" onDoubleClick={stop} onPointerUp={stop}>
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-label={`Show photo: ${p.alt}`}
              aria-pressed={i === shown}
              onClick={() => setShown(i)}
              className={`overflow-hidden rounded-xl transition ${focusRing} ${
                i === shown ? "ring-3 ring-[var(--color-rose-ink)]" : "opacity-75 hover:opacity-100"
              }`}
            >
              <Image src={p.src} alt="" width={p.size[0]} height={p.size[1]} className="h-20 w-auto" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Role({ entry }: { entry: ExperienceEntry }) {
  return (
    <FlipStory story={stories[entry.id]} title={entry.organization} subtitle={entry.role} period={entry.period}>
      <div
        className={`grid items-start gap-x-8 gap-y-6 rounded-[2rem] bg-[#fffdfb] p-4 pb-12 shadow-[0_18px_36px_-16px_rgba(35,60,90,.4)] sm:p-6 sm:pb-12 ${
          entry.gallery ? "xl:grid-cols-2" : ""
        }`}
      >
        {entry.gallery && <Photos photos={entry.gallery} />}
        <div className="px-1 sm:px-3 sm:pt-3">
          {entry.highlight && (
            <p className="mb-7">
              <span className="block font-display text-5xl font-bold leading-none tracking-[-0.05em] text-[var(--color-rose-ink)] sm:text-7xl">
                {entry.highlight.value}
              </span>
              <span className="mt-2 block text-[17px]">{entry.highlight.label}</span>
            </p>
          )}
          <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">{entry.role}</h3>
          <p className="mt-1 text-[17px]">{entry.organization}</p>
          <p className="text-[16px] text-[var(--color-muted)]">
            {[entry.location, entry.period].filter(Boolean).join(" · ")}
          </p>
          <ul className="mt-5 max-w-[68ch] list-disc space-y-2.5 pl-5 text-[17px] leading-relaxed text-[var(--color-muted)]">
            {entry.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>
      </div>
    </FlipStory>
  );
}

/** Pick a role on the left; its photos, biggest result and details fill the right. */
export function ExperienceSection() {
  const [activeId, setActiveId] = useState(experiences[0].id);
  const active = experiences.find((e) => e.id === activeId)!;
  const groups = [
    { label: "Work", entries: experiences.filter((e) => e.kind === "work") },
    { label: "Clubs & Leadership", entries: experiences.filter((e) => e.kind === "club") },
  ];

  return (
    <WidePanel color="#bcd8ec">
      <PanelHeading>Experience</PanelHeading>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8">
        <div className="-mx-4 flex gap-6 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:block lg:space-y-6 lg:overflow-visible lg:p-0">
          {groups.map((group) => (
            <div key={group.label} className="shrink-0">
              <p className="mb-2 px-4 text-[15px] font-semibold text-[var(--color-ink)]/75">{group.label}</p>
              <div className="flex gap-1.5 lg:flex-col">
                {group.entries.map((e) => {
                  const on = e.id === activeId;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActiveId(e.id)}
                      className={`shrink-0 rounded-[1.1rem] px-4 py-3 text-left transition-colors ${focusRing} ${
                        on ? "bg-[var(--color-ink)] text-white" : "hover:bg-white/45"
                      }`}
                    >
                      <span className="block text-[18px] font-bold leading-tight">{e.shortName}</span>
                      <span className="block whitespace-nowrap text-[15px]">{e.period}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            className="min-w-0"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Role entry={active} />
          </motion.div>
        </AnimatePresence>
      </div>
    </WidePanel>
  );
}
