"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects, profile, type ProjectEntry } from "@/lib/profile";
import { FlipStory } from "@/components/scrapbook/FlipStory";
import { PanelHeading, WidePanel } from "@/components/sections/WidePanel";
import { stories } from "@/lib/stories";

/** The picture on top of each award-winning project. */
const art: Record<string, ReactNode> = {
  finfolio: (
    <div className="absolute inset-0 grid place-items-center bg-[#bcd8ec] p-4">
      <div className="w-full max-w-[21rem] rounded-[1.4rem] bg-white p-4 shadow-[0_14px_30px_-12px_rgba(35,60,90,.45)] sm:p-5">
        <p className="text-[16px] font-bold sm:text-[18px]">This month&apos;s budget</p>
        {[
          { label: "Groceries", fill: "62%", color: "#4f8fc0" },
          { label: "Subscriptions", fill: "35%", color: "#f0b429" },
          { label: "Savings goal", fill: "80%", color: "#a14467" },
        ].map((bar) => (
          <div key={bar.label} className="mt-2 grid grid-cols-[6.5rem_1fr] items-center gap-3 text-[14px] sm:mt-3 sm:text-[15px]">
            {bar.label}
            <span className="h-2.5 overflow-hidden rounded-full bg-[#eeeae5] sm:h-3">
              <span className="block h-full rounded-full" style={{ width: bar.fill, background: bar.color }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  ),
  safespace: (
    <div className="absolute inset-0 grid place-content-center gap-2.5 bg-[#f3bccd] p-5 text-[15px] leading-snug sm:text-[16px]">
      <p className="w-fit rounded-[1.1rem] rounded-bl-md bg-white px-4 py-2.5">Can I ask something private?</p>
      <p className="ml-auto max-w-[17rem] rounded-[1.1rem] rounded-br-md bg-[var(--color-rose-ink)] px-4 py-2.5 text-white">
        Always. Answers come from WHO-backed sources.
      </p>
    </div>
  ),
};

function Details({ project }: { project: ProjectEntry }) {
  return (
    <>
      <ul className="max-w-[75ch] list-disc space-y-2 pl-5 text-[17px] leading-relaxed text-[var(--color-muted)]">
        {project.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      <p className="mt-4 text-[16px] font-semibold">{project.tags.join(", ")}</p>
      {project.href && (
        <a href={project.href} className="mt-3 inline-block text-[17px] font-semibold text-[var(--color-rose-ink)] underline">
          View project
        </a>
      )}
    </>
  );
}

function ProjectRow({ project }: { project: ProjectEntry }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-t-2 border-[var(--color-ink)]/15">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="grid w-full grid-cols-[minmax(0,1fr)_1.5rem] items-baseline gap-x-5 rounded-2xl px-2 py-5 text-left transition-colors hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-[var(--color-rose-ink)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_9rem_1.5rem]"
      >
        <span className="font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl">{project.title}</span>
        <span className="hidden text-[16px] lg:block">{project.tags.slice(0, 4).join(", ")}</span>
        <span className="hidden text-[16px] lg:block">{project.period}</span>
        <span aria-hidden className={`text-2xl leading-none transition-transform ${open ? "rotate-45" : ""}`}>
          +
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <FlipStory story={stories[project.id]} title={project.title} period={project.period}>
              <div className="mb-5 rounded-[1.6rem] bg-[#fffdfb] p-5 pb-12 sm:p-7 sm:pb-12">
                <p className="mb-3 text-[16px] lg:hidden">{project.period}</p>
                <Details project={project} />
              </div>
            </FlipStory>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Award winners go big; everything else is one line that opens when clicked. */
export function ProjectsSection() {
  const winners = projects.filter((p) => p.award);
  const rest = projects.filter((p) => !p.award);

  return (
    <WidePanel color="#cdebd5">
      <PanelHeading>Projects</PanelHeading>
      <p className="mt-4 text-[17px]">
        Hackathon builds and Rutgers coursework — more on{" "}
        <a href={profile.github} className="font-semibold underline">
          GitHub
        </a>
        !
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {winners.map((project) => (
          <FlipStory
            key={project.id}
            story={stories[project.id]}
            title={project.title}
            subtitle={project.award}
            period={project.period}
          >
            <article className="h-full rounded-[2rem] bg-[#fffdfb] p-3 pb-12 shadow-[0_18px_36px_-16px_rgba(35,80,55,.4)]">
              <div className="relative aspect-[19/10] overflow-hidden rounded-[1.4rem]">{art[project.id]}</div>
              <div className="px-3 pt-6 sm:px-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{project.title}</h3>
                  <p className="text-[16px] text-[var(--color-muted)]">{project.period}</p>
                </div>
                <p className="mb-4 mt-1.5 text-[17px] font-bold text-[var(--color-rose-ink)]">{project.award}</p>
                <Details project={project} />
              </div>
            </article>
          </FlipStory>
        ))}
      </div>

      <ul className="mt-12 border-b-2 border-[var(--color-ink)]/15">
        {rest.map((project) => (
          <ProjectRow key={project.id} project={project} />
        ))}
      </ul>
    </WidePanel>
  );
}
