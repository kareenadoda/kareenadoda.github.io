"use client";

import { motion } from "framer-motion";
import { FlipStory } from "@/components/scrapbook/FlipStory";
import { LabelTag } from "@/components/scrapbook/LabelTag";
import { StickyNote } from "@/components/scrapbook/StickyNote";
import type { TechEntry } from "@/lib/tech";

/** Tool cards like the ones in Projects: double-tap one for the longer write-up. */
export function TechCards({ entries }: { entries: TechEntry[] }) {
  return (
    <div className="space-y-5">
      {entries.map((entry, i) => {
        const color = i % 2 === 0 ? "pink" : "white";
        return (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, x: i % 2 === 0 ? -8 : 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            style={{ rotate: i % 2 === 0 ? "-0.5deg" : "0.5deg" }}
          >
            <FlipStory parts={entry.details} title={entry.title} subtitle={entry.category} color={color}>
              <StickyNote color={color} className="!p-5 !pb-9 sm:!p-6 sm:!pb-9">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                  <h3 className="font-display text-xl font-bold">{entry.title}</h3>
                  <span className="font-hand text-xs text-[var(--color-muted)]">{entry.category}</span>
                </div>
                <p className="mt-1 font-display text-base font-semibold text-[var(--color-rose-ink)]">
                  {entry.headline}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {entry.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="font-hand text-sm leading-snug text-[var(--color-muted)] before:mr-1.5 before:content-['•']"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.tags.map((tag) => (
                    <LabelTag key={tag} color="yellow" className="!px-2 !py-0.5 !text-xs">
                      {tag}
                    </LabelTag>
                  ))}
                </div>
              </StickyNote>
            </FlipStory>
          </motion.div>
        );
      })}
    </div>
  );
}
